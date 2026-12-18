package com.example.inventory.repository;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.inventory.entity.Sale;

public interface SaleRepository extends JpaRepository<Sale, Long> {
    List<Sale> findTop8ByOrderByCreatedAtDesc();
    long countByCreatedAtGreaterThanEqual(Instant from);
    List<Sale> findByCreatedAtGreaterThanEqual(Instant from);
}
