package com.example.inventory.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.inventory.service.SaleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/pos/sales")
public class SaleController {
    private final SaleService sales;
    public SaleController(SaleService sales) { this.sales = sales; }

    @GetMapping
    public java.util.List<SaleService.SaleView> list() {
        return sales.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleService.Receipt complete(@Valid @RequestBody SaleService.SaleRequest request) {
        return sales.complete(request);
    }
}
