package com.example.inventory.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.inventory.entity.Inventory;
import com.example.inventory.repository.InventoryRepository;
import com.example.inventory.repository.ProductRepository;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductRepository products;
    private final InventoryRepository inventory;

    public ProductController(ProductRepository products, InventoryRepository inventory) {
        this.products = products;
        this.inventory = inventory;
    }

    @GetMapping
    public List<ProductView> list() {
        return products.findByActiveTrueOrderByNameAsc().stream().map(product -> {
            Inventory stock = inventory.findById(product.getId()).orElseThrow();
            return new ProductView(product.getId(), product.getSku(), product.getBarcode(), product.getName(), product.getBrand(),
                    product.getCategoryId(), product.getSupplierId(), product.getUnit(), product.getCostPrice(), product.getSellingPrice(),
                    product.getTaxRate(), stock.getCurrentStock(), stock.getReservedStock());
        }).toList();
    }

    public record ProductView(Long id, String sku, String barcode, String name, String brand, Long categoryId, Long supplierId,
            String unit, BigDecimal costPrice, BigDecimal sellingPrice, BigDecimal taxRate, int currentStock, int reservedStock) {}
}
