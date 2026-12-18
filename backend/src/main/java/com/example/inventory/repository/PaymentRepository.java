package com.example.inventory.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.inventory.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {}
