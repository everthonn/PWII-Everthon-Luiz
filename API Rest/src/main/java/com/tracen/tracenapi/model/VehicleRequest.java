package com.tracen.tracenapi.model;

/**
 * Record que representa o corpo da requisição para criar ou atualizar um veículo.
 */
public record VehicleRequest(
        String model,
        String brand,
        String plate,
        String category,
        Double dailyRate,
        Integer mileage,
        Integer year,
        String status
) {}
