package com.example.inventory.repository;

import java.time.Instant;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.inventory.entity.SaleItem;

public interface SaleItemRepository extends JpaRepository<SaleItem, Long> {
    @Query("select coalesce(sum(si.quantity), 0) from SaleItem si join Sale s on s.id = si.saleId where si.productId = :productId and s.createdAt >= :from")
    Long unitsSoldSince(@Param("productId") Long productId, @Param("from") Instant from);
}
