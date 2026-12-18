package com.example.inventory.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

@Entity
@Table(name = "inventory")
public class Inventory {
    @Id @Column(name = "product_id") private Long productId;
    @Column(name = "current_stock", nullable = false) private Integer currentStock;
    @Column(name = "reserved_stock", nullable = false) private Integer reservedStock;
    @Column(name = "updated_at", insertable = false, updatable = false) private Instant updatedAt;
    @Version private long version;

    protected Inventory() {}
    public Long getProductId() { return productId; }
    public Integer getCurrentStock() { return currentStock; }
    public Integer getReservedStock() { return reservedStock; }
    public Instant getUpdatedAt() { return updatedAt; }
    public long getVersion() { return version; }
    public void setCurrentStock(int currentStock) { this.currentStock = currentStock; }
}
