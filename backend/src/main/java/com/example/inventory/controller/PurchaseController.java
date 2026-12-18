package com.example.inventory.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.inventory.service.PurchaseService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/purchases")
public class PurchaseController {
    private final PurchaseService purchases;
    public PurchaseController(PurchaseService purchases) { this.purchases = purchases; }

    @GetMapping
    public List<PurchaseService.PurchaseOrderView> list() {
        return purchases.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseService.OrderReceipt create(@Valid @RequestBody PurchaseService.CreateOrder request) {
        return purchases.create(request);
    }

    @PostMapping("/{id}/receive")
    public PurchaseService.OrderReceipt receive(@PathVariable Long id) { return purchases.receive(id); }
}
