package com.example.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "inventory_movements")
public class InventoryMovement {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "product_id", nullable = false) private Long productId;
    @Column(name = "movement_type", nullable = false) private String movementType;
    @Column(name = "quantity_delta", nullable = false) private Integer quantityDelta;
    @Column(name = "previous_stock", nullable = false) private Integer previousStock;
    @Column(name = "new_stock", nullable = false) private Integer newStock;
    @Column(name = "reference_type") private String referenceType;
    @Column(name = "reference_id") private Long referenceId;
    @Column(nullable = false) private String actor;
    private String notes;

    protected InventoryMovement() {}
    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public String getMovementType() { return movementType; }
    public Integer getQuantityDelta() { return quantityDelta; }
    public Integer getPreviousStock() { return previousStock; }
    public Integer getNewStock() { return newStock; }
    public String getReferenceType() { return referenceType; }
    public Long getReferenceId() { return referenceId; }
    public String getActor() { return actor; }
    public String getNotes() { return notes; }
    public InventoryMovement(Long productId, int quantityDelta, int previousStock, int newStock, Long saleId, String actor) {
        this(productId, "SALE", quantityDelta, previousStock, newStock, "SALE", saleId, actor, null);
    }
    public InventoryMovement(Long productId, String movementType, int quantityDelta, int previousStock, int newStock,
            String referenceType, Long referenceId, String actor, String notes) {
        this.productId = productId; this.movementType = movementType; this.quantityDelta = quantityDelta;
        this.previousStock = previousStock; this.newStock = newStock; this.referenceType = referenceType;
        this.referenceId = referenceId; this.actor = actor; this.notes = notes;
    }
}
