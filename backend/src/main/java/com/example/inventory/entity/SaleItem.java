package com.example.inventory.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "sale_items")
public class SaleItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "sale_id", nullable = false) private Long saleId;
    @Column(name = "product_id", nullable = false) private Long productId;
    @Column(name = "product_name", nullable = false) private String productName;
    @Column(nullable = false) private Integer quantity;
    @Column(name = "unit_price", nullable = false) private BigDecimal unitPrice;
    @Column(name = "unit_cost", nullable = false) private BigDecimal unitCost;
    @Column(name = "line_total", nullable = false) private BigDecimal lineTotal;

    protected SaleItem() {}
    public Long getId() { return id; }
    public Long getSaleId() { return saleId; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public Integer getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public BigDecimal getUnitCost() { return unitCost; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public SaleItem(Long saleId, Long productId, String productName, Integer quantity, BigDecimal unitPrice, BigDecimal unitCost) {
        this.saleId = saleId; this.productId = productId; this.productName = productName;
        this.quantity = quantity; this.unitPrice = unitPrice; this.unitCost = unitCost;
        this.lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity));
    }
}
