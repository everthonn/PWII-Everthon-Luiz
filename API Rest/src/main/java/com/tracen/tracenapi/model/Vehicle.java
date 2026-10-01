package com.tracen.tracenapi.model;

import java.time.Instant;

/**
 * Record que representa um veículo na frota da locadora.
 */
public record Vehicle(
        long id,
        String model,
        String brand,
        String plate,
        String category,
        double dailyRate,
        int mileage,
        int year,
        String status,
        String createdAt,
        String updatedAt
) {
    public static Vehicle create(long id, String model, String brand, String plate,
                                 String category, double dailyRate, int mileage, int year, String status) {
        String now = Instant.now().toString();
        String finalStatus = (status != null && !status.isBlank()) ? status.toUpperCase() : "DISPONIVEL";
        return new Vehicle(id, model, brand, plate.toUpperCase(), category, dailyRate, mileage, year, finalStatus, now, now);
    }

    public Vehicle withUpdates(String model, String brand, String plate,
                               String category, double dailyRate, int mileage, int year, String status) {
        return new Vehicle(this.id, model, brand, plate.toUpperCase(), category, dailyRate, mileage, year,
                status != null ? status.toUpperCase() : this.status, this.createdAt, Instant.now().toString());
    }

    public Vehicle withStatus(String newStatus) {
        return new Vehicle(this.id, this.model, this.brand, this.plate, this.category,
                this.dailyRate, this.mileage, this.year, newStatus.toUpperCase(), this.createdAt, Instant.now().toString());
    }

    public Vehicle withReturn(int newMileage) {
        return new Vehicle(this.id, this.model, this.brand, this.plate, this.category,
                this.dailyRate, newMileage, this.year, "DISPONIVEL", this.createdAt, Instant.now().toString());
    }
}
