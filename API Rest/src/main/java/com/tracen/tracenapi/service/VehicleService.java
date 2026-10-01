package com.tracen.tracenapi.service;

import com.tracen.tracenapi.model.Vehicle;
import com.tracen.tracenapi.model.VehicleRequest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class VehicleService {

    private final Map<Long, Vehicle> store = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(11);

    {
        List<Vehicle> seed = List.of(
            new Vehicle(1, "Onix Plus 1.0 Turbo", "Chevrolet", "BRA2E19", "Sedan", 139.90, 18450, 2023, "DISPONIVEL", "2024-01-10T00:00:00Z", "2024-01-10T00:00:00Z"),
            new Vehicle(2, "HB20 Vision 1.0", "Hyundai", "HYU3A44", "Hatch", 109.90, 32100, 2022, "ALUGADO", "2024-01-15T00:00:00Z", "2024-02-01T00:00:00Z"),
            new Vehicle(3, "Corolla Cross XRE 2.0", "Toyota", "TOY7K88", "SUV", 259.90, 12400, 2024, "DISPONIVEL", "2024-02-10T00:00:00Z", "2024-02-10T00:00:00Z"),
            new Vehicle(4, "Jeep Renegade Longitude 1.3 Turbo", "Jeep", "JEE9F12", "SUV", 219.90, 26800, 2023, "ALUGADO", "2024-02-20T00:00:00Z", "2024-03-05T00:00:00Z"),
            new Vehicle(5, "Fiat Strada Freedom 1.3 CS", "Fiat", "FIA4C55", "Picape", 159.90, 41200, 2022, "DISPONIVEL", "2024-03-01T00:00:00Z", "2024-03-01T00:00:00Z"),
            new Vehicle(6, "Volkswagen Polo Track 1.0", "Volkswagen", "POL1B99", "Hatch", 99.90, 15300, 2023, "DISPONIVEL", "2024-03-15T00:00:00Z", "2024-03-15T00:00:00Z"),
            new Vehicle(7, "Toyota Hilux SRX 2.8 4x4", "Toyota", "HIL8D77", "Picape", 389.90, 38900, 2023, "DISPONIVEL", "2024-04-01T00:00:00Z", "2024-04-01T00:00:00Z"),
            new Vehicle(8, "BYD Dolphin EV 100% Eletrico", "BYD", "BYD5E21", "Eletrico", 199.90, 8400, 2024, "DISPONIVEL", "2024-04-10T00:00:00Z", "2024-04-10T00:00:00Z"),
            new Vehicle(9, "Nissan Kicks Advance 1.6 CVT", "Nissan", "NIS6H33", "SUV", 189.90, 51200, 2022, "MANUTENCAO", "2024-04-15T00:00:00Z", "2024-05-02T00:00:00Z"),
            new Vehicle(10, "Honda Civic Touring 1.5 Turbo", "Honda", "CIV9G90", "Sedan", 279.90, 22100, 2023, "ALUGADO", "2024-05-01T00:00:00Z", "2024-05-18T00:00:00Z")
        );
        seed.forEach(v -> store.put(v.id(), v));
    }

    public List<Vehicle> getAll(String category, String brand, String status, String search) {
        return store.values().stream()
                .filter(v -> category == null || v.category().equalsIgnoreCase(category))
                .filter(v -> brand == null || v.brand().equalsIgnoreCase(brand))
                .filter(v -> status == null || v.status().equalsIgnoreCase(status))
                .filter(v -> search == null ||
                        v.model().toLowerCase().contains(search.toLowerCase()) ||
                        v.brand().toLowerCase().contains(search.toLowerCase()) ||
                        v.plate().toLowerCase().contains(search.toLowerCase()))
                .sorted(Comparator.comparingLong(Vehicle::id))
                .collect(Collectors.toList());
    }

    public Optional<Vehicle> getById(long id) {
        return Optional.ofNullable(store.get(id));
    }

    public boolean existsByPlate(String plate, Long excludeId) {
        return store.values().stream()
                .anyMatch(v -> v.plate().equalsIgnoreCase(plate.trim()) && (excludeId == null || v.id() != excludeId));
    }

    public Vehicle create(VehicleRequest req) {
        long id = nextId.getAndIncrement();
        int mileage = req.mileage() != null ? req.mileage() : 0;
        int year = req.year() != null ? req.year() : 2024;
        Vehicle vehicle = Vehicle.create(id, req.model(), req.brand(), req.plate(), req.category(), req.dailyRate(), mileage, year, req.status());
        store.put(id, vehicle);
        return vehicle;
    }

    public Optional<Vehicle> update(long id, VehicleRequest req) {
        if (!store.containsKey(id)) return Optional.empty();

        Vehicle current = store.get(id);
        int mileage = req.mileage() != null ? req.mileage() : current.mileage();
        int year = req.year() != null ? req.year() : current.year();
        Vehicle updated = current.withUpdates(req.model(), req.brand(), req.plate(), req.category(), req.dailyRate(), mileage, year, req.status());
        store.put(id, updated);
        return Optional.of(updated);
    }

    public Optional<Vehicle> patch(long id, VehicleRequest req) {
        if (!store.containsKey(id)) return Optional.empty();

        Vehicle current = store.get(id);
        String model = req.model() != null && !req.model().isBlank() ? req.model() : current.model();
        String brand = req.brand() != null && !req.brand().isBlank() ? req.brand() : current.brand();
        String plate = req.plate() != null && !req.plate().isBlank() ? req.plate().toUpperCase() : current.plate();
        String category = req.category() != null && !req.category().isBlank() ? req.category() : current.category();
        double dailyRate = req.dailyRate() != null && req.dailyRate() > 0 ? req.dailyRate() : current.dailyRate();
        int mileage = req.mileage() != null && req.mileage() >= 0 ? req.mileage() : current.mileage();
        int year = req.year() != null && req.year() > 1990 ? req.year() : current.year();
        String status = req.status() != null && !req.status().isBlank() ? req.status().toUpperCase() : current.status();

        Vehicle updated = current.withUpdates(model, brand, plate, category, dailyRate, mileage, year, status);
        store.put(id, updated);
        return Optional.of(updated);
    }

    public Map<String, Object> rentVehicle(long id) {
        Vehicle v = store.get(id);
        if (v == null) return Map.of("error", "NOT_FOUND");
        if ("ALUGADO".equalsIgnoreCase(v.status())) {
            return Map.of("error", "ALREADY_RENTED", "message", "O veiculo ja se encontra alugado.");
        }
        if ("MANUTENCAO".equalsIgnoreCase(v.status())) {
            return Map.of("error", "IN_MAINTENANCE", "message", "O veiculo esta em manutencao.");
        }
        Vehicle updated = v.withStatus("ALUGADO");
        store.put(id, updated);
        return Map.of("success", true, "data", updated);
    }

    public Map<String, Object> returnVehicle(long id, Integer newMileage) {
        Vehicle v = store.get(id);
        if (v == null) return Map.of("error", "NOT_FOUND");
        if (!"ALUGADO".equalsIgnoreCase(v.status())) {
            return Map.of("error", "NOT_RENTED", "message", "O veiculo nao consta como alugado.");
        }
        int km = (newMileage != null && newMileage >= v.mileage()) ? newMileage : v.mileage();
        Vehicle updated = v.withReturn(km);
        store.put(id, updated);
        return Map.of("success", true, "data", updated);
    }

    public boolean remove(long id) {
        Vehicle v = store.get(id);
        if (v == null || "ALUGADO".equalsIgnoreCase(v.status())) {
            return false;
        }
        return store.remove(id) != null;
    }

    public List<String> getDistinctCategories() {
        return store.values().stream()
                .map(Vehicle::category)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public Map<String, Object> getStats() {
        if (store.isEmpty()) {
            return Map.of("total", 0, "available", 0, "rented", 0, "maintenance", 0);
        }

        long available = store.values().stream().filter(v -> "DISPONIVEL".equalsIgnoreCase(v.status())).count();
        long rented = store.values().stream().filter(v -> "ALUGADO".equalsIgnoreCase(v.status())).count();
        long maintenance = store.values().stream().filter(v -> "MANUTENCAO".equalsIgnoreCase(v.status())).count();
        double occupancyRate = ((double) rented / store.size()) * 100.0;

        double avgDaily = store.values().stream()
                .mapToDouble(Vehicle::dailyRate)
                .average()
                .orElse(0.0);

        Vehicle mostExpensive = store.values().stream()
                .max(Comparator.comparingDouble(Vehicle::dailyRate))
                .orElse(null);

        Vehicle cheapest = store.values().stream()
                .min(Comparator.comparingDouble(Vehicle::dailyRate))
                .orElse(null);

        Map<String, Long> byCategory = store.values().stream()
                .collect(Collectors.groupingBy(Vehicle::category, Collectors.counting()));

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", store.size());
        stats.put("available", available);
        stats.put("rented", rented);
        stats.put("maintenance", maintenance);
        stats.put("occupancyRate", String.format(Locale.US, "%.1f%%", occupancyRate));
        stats.put("averageDailyRate", Math.round(avgDaily * 100.0) / 100.0);
        stats.put("mostExpensiveDaily", mostExpensive);
        stats.put("cheapestDaily", cheapest);
        stats.put("byCategory", byCategory);

        return stats;
    }
}
