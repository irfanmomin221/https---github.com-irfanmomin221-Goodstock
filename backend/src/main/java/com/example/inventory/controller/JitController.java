package com.example.inventory.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.inventory.service.ReplenishmentService;

@RestController
@RequestMapping("/api/jit")
public class JitController {
    private final ReplenishmentService replenishment;
    public JitController(ReplenishmentService replenishment) { this.replenishment = replenishment; }

    @GetMapping("/recommendations")
    public List<ReplenishmentService.Recommendation> recommendations(@RequestParam(defaultValue = "30") int windowDays) {
        return replenishment.recommendations(windowDays);
    }
}
