package com.tracen.tracenapi.controller;

import com.tracen.tracenapi.model.ApiResponse;
import com.tracen.tracenapi.model.Vehicle;
import com.tracen.tracenapi.model.VehicleRequest;
import com.tracen.tracenapi.service.VehicleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/vehicle")
public class VehicleController {

    private final VehicleService service;

    public VehicleController(VehicleService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Vehicle>> getAll(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(service.getAll(category, brand, status, search));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(service.getStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable long id) {
        return service.getById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(new ApiResponse("Veículo não encontrado na frota da locadora.")));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody VehicleRequest req) {
        if (req.model() == null || req.model().isBlank() ||
            req.brand() == null || req.brand().isBlank() ||
            req.plate() == null || req.plate().isBlank() ||
            req.category() == null || req.category().isBlank() ||
            req.dailyRate() == null || req.dailyRate() <= 0) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Dados do veículo inválidos ou campos obrigatórios ausentes."));
        }

        if (service.existsByPlate(req.plate(), null)) {
            return ResponseEntity.status(409)
                    .body(new ApiResponse("Já existe um veículo cadastrado com a placa " + req.plate().toUpperCase()));
        }

        Vehicle created = service.create(req);
        return ResponseEntity.status(201).body(new ApiResponse("Veículo cadastrado na frota com sucesso!", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable long id, @RequestBody VehicleRequest req) {
        if (service.existsByPlate(req.plate(), id)) {
            return ResponseEntity.status(409)
                    .body(new ApiResponse("Já existe outro veículo cadastrado com a placa " + req.plate().toUpperCase()));
        }

        return service.update(id, req)
                .<ResponseEntity<?>>map(v -> ResponseEntity.ok(new ApiResponse("Veículo atualizado com sucesso!", v)))
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(new ApiResponse("Veículo não encontrado para atualização.")));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> patch(@PathVariable long id, @RequestBody VehicleRequest req) {
        if (req.plate() != null && service.existsByPlate(req.plate(), id)) {
            return ResponseEntity.status(409)
                    .body(new ApiResponse("A placa informada já está em uso por outro veículo."));
        }

        return service.patch(id, req)
                .<ResponseEntity<?>>map(v -> ResponseEntity.ok(new ApiResponse("Veículo atualizado parcialmente!", v)))
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(new ApiResponse("Veículo não encontrado para alteração.")));
    }

    @PatchMapping("/{id}/rent")
    public ResponseEntity<?> rent(@PathVariable long id) {
        Map<String, Object> result = service.rentVehicle(id);
        if ("NOT_FOUND".equals(result.get("error"))) {
            return ResponseEntity.status(404).body(new ApiResponse("Veículo não encontrado para locação."));
        }
        if (result.containsKey("error")) {
            return ResponseEntity.badRequest().body(new ApiResponse((String) result.get("message")));
        }
        return ResponseEntity.ok(new ApiResponse("Veículo alugado com sucesso!", result.get("data")));
    }

    @PatchMapping("/{id}/return")
    public ResponseEntity<?> returnCar(@PathVariable long id, @RequestBody(required = false) Map<String, Integer> body) {
        Integer mileage = body != null ? body.get("mileage") : null;
        Map<String, Object> result = service.returnVehicle(id, mileage);
        if ("NOT_FOUND".equals(result.get("error"))) {
            return ResponseEntity.status(404).body(new ApiResponse("Veículo não encontrado para devolução."));
        }
        if (result.containsKey("error")) {
            return ResponseEntity.badRequest().body(new ApiResponse((String) result.get("message")));
        }
        return ResponseEntity.ok(new ApiResponse("Veículo devolvido com sucesso!", result.get("data")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable long id) {
        boolean removed = service.remove(id);
        if (!removed) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse("Não foi possível excluir o veículo (não encontrado ou atualmente alugado)."));
        }
        return ResponseEntity.ok(new ApiResponse("Veículo removido da frota com sucesso!"));
    }
}
