package com.example.inventory.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;

import com.example.inventory.entity.Inventory;
import com.example.inventory.entity.Supplier;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.ProductRepository;
import com.example.inventory.repository.SaleItemRepository;
import com.example.inventory.repository.SupplierRepository;

@Service
public class ReplenishmentService {
    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final SaleItemRepository saleItems;
    private final SupplierRepository suppliers;

    public ReplenishmentService(ProductRepository products, InventoryRepository inventory, SaleItemRepository saleItems, SupplierRepository suppliers) {
        this.products = products;
        this.inventory = inventory;
        this.saleItems = saleItems;
        this.suppliers = suppliers;
    }

    public List<Recommendation> recommendations(int windowDays) {
        int days = Math.max(7, Math.min(windowDays, 90));
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        return products.findByActiveTrueOrderByNameAsc().stream().map(product -> {
            Inventory stock = inventory.findById(product.getId()).orElseThrow();
            Long unitsSold = saleItems.unitsSoldSince(product.getId(), since);
            long sold = unitsSold == null ? 0 : unitsSold;
            double demand = (double) sold / days;
            int currentStock = Objects.requireNonNullElse(stock.getCurrentStock(), 0);
            int safetyDays = Objects.requireNonNullElse(product.getSafetyDays(), 2);
            int minimumOrderQuantity = Objects.requireNonNullElse(product.getMinimumOrderQuantity(), 1);
            int packSize = Math.max(1, Objects.requireNonNullElse(product.getPackSize(), 1));
                int leadTime = 3;
                if (product.getSupplierId() != null) {
                    Supplier supplier = suppliers.findById(product.getSupplierId()).orElse(null);
                    if (supplier != null) leadTime = supplier.getLeadTimeDays();
                }
                JitCalculator.Result calculation = JitCalculator.calculate(currentStock, demand, leadTime, safetyDays,
                    minimumOrderQuantity, packSize, product.getMaximumStock());
            return new Recommendation(product.getId(), product.getSku(), product.getName(), product.getCategoryId(), product.getSupplierId(),
                    currentStock, sold, demand, calculation.daysRemaining(), calculation.safetyStock(), calculation.reorderPoint(),
                    calculation.suggestedQuantity(), calculation.status(), calculation.priority(),
                    leadTime, product.getCostPrice(), product.getSellingPrice());
        }).sorted(Comparator.comparingInt(item -> priorityOrder(item.priority()))).toList();
    }

    private int priorityOrder(String priority) {
        return switch (priority) { case "CRITICAL" -> 0; case "HIGH" -> 1; case "MEDIUM" -> 2; default -> 3; };
    }

    public record Recommendation(Long productId, String sku, String productName, Long categoryId, Long supplierId,
            int currentStock, long unitsSoldInWindow, double averageDailyDemand, double daysRemaining,
            double safetyStock, double reorderPoint, int suggestedOrderQuantity, String status, String priority,
            int leadTimeDays, java.math.BigDecimal costPrice, java.math.BigDecimal sellingPrice) {}
}
