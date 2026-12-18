package com.example.inventory.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "purchase_orders")
public class PurchaseOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "po_number", nullable = false, unique = true) private String poNumber;
    @Column(name = "supplier_id", nullable = false) private Long supplierId;
    @Column(nullable = false) private String status;
    @Column(name = "expected_delivery") private LocalDate expectedDelivery;
    @Column(nullable = false) private BigDecimal total;

    protected PurchaseOrder() {}
    public PurchaseOrder(String poNumber, Long supplierId, LocalDate expectedDelivery, BigDecimal total) {
        this.poNumber = poNumber; this.supplierId = supplierId; this.expectedDelivery = expectedDelivery;
        this.total = total; this.status = "ORDERED";
    }
    public Long getId() { return id; }
    public String getPoNumber() { return poNumber; }
    public Long getSupplierId() { return supplierId; }
    public String getStatus() { return status; }
    public LocalDate getExpectedDelivery() { return expectedDelivery; }
    public BigDecimal getTotal() { return total; }
    public void setStatus(String status) { this.status = status; }
}
