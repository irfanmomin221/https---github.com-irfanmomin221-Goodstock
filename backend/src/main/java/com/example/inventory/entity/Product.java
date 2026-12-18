package com.example.inventory.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String sku;
    private String barcode;
    @Column(nullable = false) private String name;
    private String brand;
    @Column(name = "category_id", nullable = false) private Long categoryId;
    @Column(name = "supplier_id") private Long supplierId;
    @Column(nullable = false) private String unit;
    @Column(name = "cost_price", nullable = false) private BigDecimal costPrice;
    @Column(name = "selling_price", nullable = false) private BigDecimal sellingPrice;
    @Column(name = "tax_rate", nullable = false) private BigDecimal taxRate;
    @Column(name = "safety_days", nullable = false) private Integer safetyDays;
    @Column(name = "minimum_order_quantity", nullable = false) private Integer minimumOrderQuantity;
    @Column(name = "pack_size", nullable = false) private Integer packSize;
    @Column(name = "maximum_stock") private Integer maximumStock;
    @Column(nullable = false) private boolean active;

    protected Product() {}
    public Long getId() { return id; }
    public String getSku() { return sku; }
    public String getBarcode() { return barcode; }
    public String getName() { return name; }
    public String getBrand() { return brand; }
    public Long getCategoryId() { return categoryId; }
    public Long getSupplierId() { return supplierId; }
    public String getUnit() { return unit; }
    public BigDecimal getCostPrice() { return costPrice; }
    public BigDecimal getSellingPrice() { return sellingPrice; }
    public BigDecimal getTaxRate() { return taxRate; }
    public Integer getSafetyDays() { return safetyDays; }
    public Integer getMinimumOrderQuantity() { return minimumOrderQuantity; }
    public Integer getPackSize() { return packSize; }
    public Integer getMaximumStock() { return maximumStock; }
    public boolean isActive() { return active; }
}
