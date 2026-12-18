package com.example.inventory.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.InventoryMovement;
import com.example.inventory.entity.Payment;
import com.example.inventory.entity.Product;
import com.example.inventory.entity.Sale;
import com.example.inventory.entity.SaleItem;
import com.example.inventory.repository.InventoryMovementRepository;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.PaymentRepository;
import com.example.inventory.repository.ProductRepository;
import com.example.inventory.repository.SaleItemRepository;
import com.example.inventory.repository.SaleRepository;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;

@Service
public class SaleService {
    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final SaleRepository sales;
    private final SaleItemRepository saleItems;
    private final InventoryMovementRepository movements;
    private final PaymentRepository payments;

    public SaleService(ProductRepository products, InventoryRepository inventory, SaleRepository sales,
            SaleItemRepository saleItems, InventoryMovementRepository movements, PaymentRepository payments) {
        this.products = products;
        this.inventory = inventory;
        this.sales = sales;
        this.saleItems = saleItems;
        this.movements = movements;
        this.payments = payments;
    }

    @Transactional
    public Receipt complete(SaleRequest request) {
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal tax = BigDecimal.ZERO;
        if (request.items() == null || request.items().isEmpty()) throw new IllegalArgumentException("A sale must contain at least one item");
        if (!java.util.Set.of("CASH", "CARD", "UPI").contains(request.paymentMethod())) throw new IllegalArgumentException("Unsupported payment method");
        java.util.Map<Long, Integer> quantities = new java.util.LinkedHashMap<>();
        request.items().forEach(line -> quantities.merge(line.productId(), line.quantity(), Math::addExact));
        java.util.List<SaleLine> lines = quantities.entrySet().stream()
            .map(entry -> new SaleLine(entry.getKey(), entry.getValue())).toList();
        for (SaleLine line : lines) {
            Product product = products.findById(line.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found: " + line.productId()));
            Inventory stock = inventory.findForUpdate(product.getId()).orElseThrow(() -> new IllegalStateException("Inventory record missing for " + product.getSku()));
            if (stock.getCurrentStock() - stock.getReservedStock() < line.quantity()) {
                throw new IllegalStateException("Not enough available stock for " + product.getName());
            }
            BigDecimal lineValue = product.getSellingPrice().multiply(BigDecimal.valueOf(line.quantity()));
            subtotal = subtotal.add(lineValue);
            tax = tax.add(lineValue.multiply(product.getTaxRate()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP));
        }
        BigDecimal discount = request.discountAmount() == null ? BigDecimal.ZERO : request.discountAmount();
        if (discount.signum() < 0 || discount.compareTo(subtotal) > 0) throw new IllegalArgumentException("Discount must be between zero and subtotal");
        BigDecimal total = subtotal.subtract(discount).add(tax);
        String invoice = "INV-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd-HHmmss")) + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        Sale sale = sales.save(new Sale(invoice, request.cashierName(), request.customerName(), subtotal, discount, tax, total, request.paymentMethod()));
        payments.save(new Payment(sale.getId(), request.paymentMethod(), total, null));
        for (SaleLine line : lines) {
            Product product = products.findById(line.productId()).orElseThrow();
            Inventory stock = inventory.findForUpdate(product.getId()).orElseThrow();
            int before = stock.getCurrentStock();
            int after = before - line.quantity();
            stock.setCurrentStock(after);
            saleItems.save(new SaleItem(sale.getId(), product.getId(), product.getName(), line.quantity(), product.getSellingPrice(), product.getCostPrice()));
            movements.save(new InventoryMovement(product.getId(), -line.quantity(), before, after, sale.getId(), request.cashierName()));
        }
        return new Receipt(sale.getId(), invoice, subtotal, discount, tax, total, request.paymentMethod());
    }

    public java.util.List<SaleView> listAll() {
        return sales.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))
            .stream().map(s -> {
                int totalQuantity = saleItems.findAll().stream()
                    .filter(item -> item.getSaleId().equals(s.getId()))
                    .mapToInt(SaleItem::getQuantity)
                    .sum();
                return new SaleView(
                    s.getId(),
                    s.getInvoiceNumber(),
                    s.getCashierName(),
                    s.getCustomerName(),
                    s.getSubtotal(),
                    s.getDiscountAmount(),
                    s.getTaxAmount(),
                    s.getTotal(),
                    s.getPaymentMethod(),
                    s.getStatus(),
                    s.getCreatedAt(),
                    Math.max(1, totalQuantity)
                );
            }).toList();
    }

    public record SaleRequest(@NotBlank String cashierName, String customerName, @NotBlank String paymentMethod,
            BigDecimal discountAmount, @NotEmpty java.util.List<@Valid SaleLine> items) {}
    public record SaleLine(@jakarta.validation.constraints.NotNull Long productId, @Positive int quantity) {}
    public record Receipt(Long saleId, String invoiceNumber, BigDecimal subtotal, BigDecimal discount, BigDecimal tax, BigDecimal total, String paymentMethod) {}
    public record SaleView(Long id, String invoiceNumber, String cashierName, String customerName,
            BigDecimal subtotal, BigDecimal discountAmount, BigDecimal taxAmount, BigDecimal total,
            String paymentMethod, String status, java.time.Instant createdAt, int itemCount) {}
}
