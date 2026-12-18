package com.example.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "suppliers")
public class Supplier {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "company_name", nullable = false) private String companyName;
    @Column(name = "lead_time_days", nullable = false) private int leadTimeDays;
    @Column(name = "minimum_order_quantity", nullable = false) private int minimumOrderQuantity;
    protected Supplier() {}
    public Long getId() { return id; }
    public String getCompanyName() { return companyName; }
    public int getLeadTimeDays() { return leadTimeDays; }
    public int getMinimumOrderQuantity() { return minimumOrderQuantity; }
}
