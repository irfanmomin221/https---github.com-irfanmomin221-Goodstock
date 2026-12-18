package com.example.inventory.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "payments")
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "sale_id", nullable = false) private Long saleId;
    @Column(name = "payment_method", nullable = false) private String paymentMethod;
    @Column(nullable = false) private BigDecimal amount;
    @Column(nullable = false) private String status;
    @Column(name = "transaction_reference") private String transactionReference;

    protected Payment() {}
    public Payment(Long saleId, String paymentMethod, BigDecimal amount, String transactionReference) {
        this.saleId = saleId; this.paymentMethod = paymentMethod; this.amount = amount;
        this.status = "RECORDED"; this.transactionReference = transactionReference;
    }
    public Long getId() { return id; }
    public Long getSaleId() { return saleId; }
    public String getPaymentMethod() { return paymentMethod; }
    public BigDecimal getAmount() { return amount; }
    public String getStatus() { return status; }
    public String getTransactionReference() { return transactionReference; }
}
