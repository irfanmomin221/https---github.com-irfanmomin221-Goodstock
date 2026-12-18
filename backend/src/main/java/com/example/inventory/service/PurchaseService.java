package com.example.inventory.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.InventoryMovement;
import com.example.inventory.entity.Product;
import com.example.inventory.entity.PurchaseOrder;
import com.example.inventory.entity.PurchaseOrderItem;
import com.example.inventory.entity.Supplier;
import com.example.inventory.repository.InventoryMovementRepository;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.ProductRepository;
import com.example.inventory.repository.PurchaseOrderItemRepository;
import com.example.inventory.repository.PurchaseOrderRepository;
import com.example.inventory.repository.SupplierRepository;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@Service
public class PurchaseService {
    private final SupplierRepository suppliers;
    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final PurchaseOrderRepository orders;
    private final PurchaseOrderItemRepository items;
    private final InventoryMovementRepository movements;

    public PurchaseService(SupplierRepository suppliers, ProductRepository products, InventoryRepository inventory,
            PurchaseOrderRepository orders, PurchaseOrderItemRepository items, InventoryMovementRepository movements) {
        this.suppliers = suppliers; this.products = products; this.inventory = inventory;
        this.orders = orders; this.items = items; this.movements = movements;
    }

    @Transactional
    public OrderReceipt create(CreateOrder request) {
        Supplier supplier = suppliers.findById(request.supplierId()).orElseThrow(() -> new IllegalArgumentException("Supplier not found"));
        if (request.items() == null || request.items().isEmpty()) throw new IllegalArgumentException("A purchase order needs at least one product");
        BigDecimal total = BigDecimal.ZERO;
        for (OrderLine line : request.items()) {
            Product product = products.findById(line.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found: " + line.productId()));
            if (product.getSupplierId() != null && !product.getSupplierId().equals(supplier.getId())) {
                throw new IllegalArgumentException(product.getName() + " is assigned to a different supplier");
            }
            total = total.add(product.getCostPrice().multiply(BigDecimal.valueOf(line.quantity())));
        }
        String number = "PO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        PurchaseOrder order = orders.save(new PurchaseOrder(number, supplier.getId(),
                LocalDate.now().plusDays(supplier.getLeadTimeDays()), total));
        for (OrderLine line : request.items()) {
            Product product = products.findById(line.productId()).orElseThrow();
            items.save(new PurchaseOrderItem(order.getId(), product.getId(), line.quantity(), product.getCostPrice()));
        }
        return new OrderReceipt(order.getId(), number, supplier.getCompanyName(), "ORDERED", total);
    }

    @Transactional
    public OrderReceipt receive(Long id) {
        PurchaseOrder order = orders.findForUpdate(id).orElseThrow(() -> new IllegalArgumentException("Purchase order not found"));
        if ("RECEIVED".equals(order.getStatus()) || "CANCELLED".equals(order.getStatus())) {
            throw new IllegalStateException("This purchase order cannot be received in its current status");
        }
        for (PurchaseOrderItem item : items.findByPurchaseOrderId(id)) {
            int remaining = item.getQuantityOrdered() - item.getQuantityReceived();
            if (remaining <= 0) continue;
            Inventory stock = inventory.findForUpdate(item.getProductId()).orElseThrow(() -> new IllegalStateException("Inventory record is missing"));
            int previous = stock.getCurrentStock();
            int updated = previous + remaining;
            stock.setCurrentStock(updated);
            item.setQuantityReceived(item.getQuantityOrdered());
            movements.save(new InventoryMovement(item.getProductId(), "PURCHASE_RECEIPT", remaining,
                    previous, updated, "PURCHASE_ORDER", id, "Inventory Manager", "Goods received"));
        }
        order.setStatus("RECEIVED");
        return new OrderReceipt(order.getId(), order.getPoNumber(), "", order.getStatus(), BigDecimal.ZERO);
    }

    public List<PurchaseOrderView> listAll() {
        return orders.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "id"))
                .stream()
                .map(po -> {
                    Supplier s = suppliers.findById(po.getSupplierId()).orElse(null);
                    List<PurchaseOrderItem> orderItems = items.findByPurchaseOrderId(po.getId());
                    int totalUnits = orderItems.stream().mapToInt(PurchaseOrderItem::getQuantityOrdered).sum();
                    List<PurchaseItemDetail> itemDetails = orderItems.stream().map(it -> {
                        Product p = products.findById(it.getProductId()).orElse(null);
                        return new PurchaseItemDetail(
                            it.getProductId(),
                            p != null ? p.getName() : "Product #" + it.getProductId(),
                            it.getQuantityOrdered(),
                            it.getQuantityReceived(),
                            it.getUnitCost()
                        );
                    }).toList();
                    return new PurchaseOrderView(
                        po.getId(),
                        po.getPoNumber(),
                        po.getSupplierId(),
                        s != null ? s.getCompanyName() : "Supplier #" + po.getSupplierId(),
                        po.getStatus(),
                        po.getExpectedDelivery(),
                        po.getTotal(),
                        totalUnits,
                        itemDetails
                    );
                }).toList();
    }

    public record CreateOrder(@NotNull Long supplierId, @NotEmpty List<@Valid OrderLine> items) {}
    public record OrderLine(@NotNull Long productId, @Positive int quantity) {}
    public record OrderReceipt(Long id, String poNumber, String supplier, String status, BigDecimal total) {}
    public record PurchaseOrderView(
        Long id,
        String poNumber,
        Long supplierId,
        String supplierName,
        String status,
        LocalDate expectedDelivery,
        BigDecimal total,
        int totalItems,
        List<PurchaseItemDetail> items
    ) {}
    public record PurchaseItemDetail(
        Long productId,
        String productName,
        int quantityOrdered,
        int quantityReceived,
        BigDecimal unitCost
    ) {}
}
