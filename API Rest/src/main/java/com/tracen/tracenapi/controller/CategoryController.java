package com.tracen.tracenapi.controller;

import com.tracen.tracenapi.service.VehicleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/category")
public class CategoryController {

    private final VehicleService service;

    public CategoryController(VehicleService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCategories() {
        List<String> categories = service.getDistinctCategories();
        return ResponseEntity.ok(Map.of(
                "message", "Categorias de veículos disponíveis na frota da DriveFleet",
                "data", categories,
                "total", categories.size()
        ));
    }
}
