package com.example.inventory.entity;

import java.math.BigDecimal;
import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "sales")
public class Sale {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "invoice_number", nullable = false, unique = true) private String invoiceNumber;
    @Column(name = "cashier_name", nullable = false) private String cashierName;
    @Column(name = "customer_name") private String customerName;
    @Column(nullable = false) private BigDecimal subtotal;
    @Column(name = "discount_amount", nullable = false) private BigDecimal discountAmount;
    @Column(name = "tax_amount", nullable = false) private BigDecimal taxAmount;
    @Column(nullable = false) private BigDecimal total;
    @Column(name = "payment_method", nullable = false) private String paymentMethod;
    @Column(nullable = false) private String status;
    @Column(name = "created_at", insertable = false, updatable = false) private Instant createdAt;

    protected Sale() {}
    public Sale(String invoiceNumber, String cashierName, String customerName, BigDecimal subtotal, BigDecimal discountAmount, BigDecimal taxAmount, BigDecimal total, String paymentMethod) {
        this.invoiceNumber = invoiceNumber; this.cashierName = cashierName; this.customerName = customerName;
        this.subtotal = subtotal; this.discountAmount = discountAmount; this.taxAmount = taxAmount;
        this.total = total; this.paymentMethod = paymentMethod; this.status = "COMPLETED";
    }
    public Long getId() { return id; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public String getCashierName() { return cashierName; }
    public String getCustomerName() { return customerName; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public BigDecimal getTaxAmount() { return taxAmount; }
    public BigDecimal getTotal() { return total; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
}
