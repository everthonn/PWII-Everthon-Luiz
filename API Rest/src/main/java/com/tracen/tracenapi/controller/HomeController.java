package com.tracen.tracenapi.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/")
public class HomeController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> home() {
        return ResponseEntity.ok(Map.of(
                "message", "🚗 Bem-vindo à API DriveFleet — Gestão de Frota e Locadora de Veículos!",
                "tagline", "Mobilidade inteligente e controle simplificado da sua frota.",
                "version", "2.0.0",
                "endpoints", Map.of(
                        "vehicles", "/vehicle",
                        "categories", "/category",
                        "stats", "/vehicle/stats"
                ),
                "dica", "Use GET /vehicle?status=DISPONIVEL para listar veículos livres para locação!"
        ));
    }
}
