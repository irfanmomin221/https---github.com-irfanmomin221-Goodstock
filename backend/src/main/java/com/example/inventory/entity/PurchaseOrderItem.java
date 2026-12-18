package com.example.inventory.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "purchase_order_items")
public class PurchaseOrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "purchase_order_id", nullable = false) private Long purchaseOrderId;
    @Column(name = "product_id", nullable = false) private Long productId;
    @Column(name = "quantity_ordered", nullable = false) private Integer quantityOrdered;
    @Column(name = "quantity_received", nullable = false) private Integer quantityReceived;
    @Column(name = "unit_cost", nullable = false) private BigDecimal unitCost;

    protected PurchaseOrderItem() {}
    public PurchaseOrderItem(Long purchaseOrderId, Long productId, int quantityOrdered, BigDecimal unitCost) {
        this.purchaseOrderId = purchaseOrderId; this.productId = productId; this.quantityOrdered = quantityOrdered;
        this.quantityReceived = 0; this.unitCost = unitCost;
    }
    public Long getId() { return id; }
    public Long getPurchaseOrderId() { return purchaseOrderId; }
    public Long getProductId() { return productId; }
    public int getQuantityOrdered() { return quantityOrdered; }
    public int getQuantityReceived() { return quantityReceived; }
    public BigDecimal getUnitCost() { return unitCost; }
    public void setQuantityReceived(int quantityReceived) { this.quantityReceived = quantityReceived; }
}
