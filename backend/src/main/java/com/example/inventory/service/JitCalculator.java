package com.example.inventory.service;

public final class JitCalculator {
    private JitCalculator() {}

    public static Result calculate(int currentStock, double averageDailyDemand, int leadTimeDays,
            int safetyDays, int minimumOrderQuantity, int packSize, Integer maximumStock) {
        double safetyStock = averageDailyDemand * safetyDays;
        double reorderPoint = averageDailyDemand * (leadTimeDays + safetyDays);
        double daysRemaining = averageDailyDemand == 0 ? Double.POSITIVE_INFINITY : currentStock / averageDailyDemand;
        String status;
        if (currentStock == 0) status = "OUT_OF_STOCK";
        else if (maximumStock != null && currentStock > maximumStock) status = "OVERSTOCKED";
        else if (daysRemaining <= leadTimeDays) status = "CRITICAL";
        else if (currentStock <= reorderPoint) status = "LOW";
        else status = "HEALTHY";

        int targetStock = (int) Math.ceil(reorderPoint);
        int suggestedQuantity = Math.max(0, targetStock - currentStock);
        int pack = Math.max(1, packSize);
        if (suggestedQuantity > 0) {
            suggestedQuantity = Math.max(Math.max(1, minimumOrderQuantity),
                    (int) (Math.ceil((double) suggestedQuantity / pack) * pack));
        }
        String priority = "OUT_OF_STOCK".equals(status) || (averageDailyDemand > 0 && daysRemaining <= leadTimeDays) ? "CRITICAL"
                : "LOW".equals(status) ? "HIGH" : "OVERSTOCKED".equals(status) ? "LOW" : "MEDIUM";
        return new Result(safetyStock, reorderPoint, daysRemaining, suggestedQuantity, status, priority);
    }

    public record Result(double safetyStock, double reorderPoint, double daysRemaining,
            int suggestedQuantity, String status, String priority) {}
}
