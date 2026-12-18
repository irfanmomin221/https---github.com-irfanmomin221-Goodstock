package com.example.inventory.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

class JitCalculatorTest {
    @Test
    void reorderQuantityCoversLeadTimeSafetyAndSupplierPacks() {
        JitCalculator.Result result = JitCalculator.calculate(4, 2, 3, 2, 6, 4, 80);

        assertEquals(4.0, result.safetyStock());
        assertEquals(10.0, result.reorderPoint());
        assertEquals(8, result.suggestedQuantity());
        assertEquals("CRITICAL", result.status());
        assertEquals("CRITICAL", result.priority());
    }

    @Test
    void higherDemandRaisesTheReorderRecommendation() {
        JitCalculator.Result steady = JitCalculator.calculate(5, 2, 3, 2, 1, 1, 100);
        JitCalculator.Result rising = JitCalculator.calculate(5, 4, 3, 2, 1, 1, 100);

        assertEquals(10.0, steady.reorderPoint());
        assertEquals(20.0, rising.reorderPoint());
        assertEquals(5, steady.suggestedQuantity());
        assertEquals(15, rising.suggestedQuantity());
    }

    @Test
    void zeroStockIsOutOfStockAndOrderQuantityIsNeverNegative() {
        JitCalculator.Result result = JitCalculator.calculate(0, 0, 4, 2, 8, 6, 50);

        assertEquals("OUT_OF_STOCK", result.status());
        assertEquals("CRITICAL", result.priority());
        assertEquals(0, result.suggestedQuantity());
    }
}
