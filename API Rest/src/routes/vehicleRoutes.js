const express = require("express");
const router = express.Router();
const service = require("../services/vehicleService");

function validateVehicle(data, requireAll = true) {
    const errors = [];

    if (requireAll || data.model !== undefined) {
        if (!data.model || typeof data.model !== "string" || data.model.trim() === "") {
            errors.push("model é obrigatório e deve ser um texto não vazio");
        }
    }

    if (requireAll || data.brand !== undefined) {
        if (!data.brand || typeof data.brand !== "string" || data.brand.trim() === "") {
            errors.push("brand é obrigatória e deve ser um texto não vazio");
        }
    }

    if (requireAll || data.plate !== undefined) {
        if (!data.plate || typeof data.plate !== "string" || data.plate.trim() === "") {
            errors.push("plate é obrigatória e deve ser uma string com a placa do veículo");
        }
    }

    if (requireAll || data.category !== undefined) {
        if (!data.category || typeof data.category !== "string" || data.category.trim() === "") {
            errors.push("category é obrigatória (ex: Hatch, Sedan, SUV, Picape)");
        }
    }

    if (requireAll || data.dailyRate !== undefined) {
        if (data.dailyRate === undefined || typeof data.dailyRate !== "number" || data.dailyRate <= 0) {
            errors.push("dailyRate é obrigatório e deve ser um número maior que zero");
        }
    }

    if (data.mileage !== undefined) {
        if (!Number.isInteger(data.mileage) || data.mileage < 0) {
            errors.push("mileage deve ser um número inteiro não negativo");
        }
    }

    if (requireAll || data.year !== undefined) {
        const currentYear = new Date().getFullYear() + 1;
        if (!data.year || !Number.isInteger(data.year) || data.year < 1990 || data.year > currentYear) {
            errors.push(`year deve ser um ano válido entre 1990 e ${currentYear}`);
        }
    }

    if (data.status !== undefined) {
        const valid = ["DISPONIVEL", "ALUGADO", "MANUTENCAO"];
        if (typeof data.status !== "string" || !valid.includes(data.status.toUpperCase())) {
            errors.push("status deve ser um dos seguintes: DISPONIVEL, ALUGADO, MANUTENCAO");
        }
    }

    return errors;
}

// ─── ROTAS ─────────────────────────────────────────────────────────────────

// GET /vehicle — lista veículos com filtros, busca, ordenação e paginação
router.get("/", (req, res) => {
    const result = service.getAll(req.query);
    res.status(200).json(result);
});

// GET /vehicle/stats — estatísticas gerais da frota da locadora
router.get("/stats", (req, res) => {
    res.status(200).json(service.getStats());
});

// GET /vehicle/:id — busca veículo por ID
router.get("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const vehicle = service.getById(id);
    if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado na frota da locadora." });
    }

    res.status(200).json(vehicle);
});

// POST /vehicle — cadastra um novo veículo na frota
router.post("/", (req, res) => {
    const errors = validateVehicle(req.body, true);
    if (errors.length) {
        return res.status(400).json({ message: "Dados do veículo inválidos!", errors });
    }

    if (service.existsByPlate(req.body.plate)) {
        return res.status(409).json({ message: `Já existe um veículo cadastrado com a placa ${req.body.plate.toUpperCase()}!` });
    }

    const vehicle = service.create(req.body);
    res.status(201).json({ message: "Veículo adicionado à frota com sucesso!", data: vehicle });
});

// PUT /vehicle/:id — atualização completa do veículo
router.put("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const errors = validateVehicle(req.body, true);
    if (errors.length) {
        return res.status(400).json({ message: "Dados do veículo inválidos!", errors });
    }

    if (service.existsByPlate(req.body.plate, id)) {
        return res.status(409).json({ message: `Já existe outro veículo cadastrado com a placa ${req.body.plate.toUpperCase()}!` });
    }

    const vehicle = service.update(id, req.body);
    if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado para atualização." });
    }

    res.status(200).json({ message: "Veículo atualizado com sucesso!", data: vehicle });
});

// PATCH /vehicle/:id — atualização parcial dos campos enviados
router.patch("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const errors = validateVehicle(req.body, false);
    if (errors.length) {
        return res.status(400).json({ message: "Dados inválidos para atualização!", errors });
    }

    if (req.body.plate && service.existsByPlate(req.body.plate, id)) {
        return res.status(409).json({ message: `A placa ${req.body.plate.toUpperCase()} já está em uso por outro veículo!` });
    }

    const vehicle = service.patch(id, req.body);
    if (!vehicle) {
        return res.status(404).json({ message: "Veículo não encontrado para alteração." });
    }

    res.status(200).json({ message: "Veículo atualizado parcialmente!", data: vehicle });
});

// PATCH /vehicle/:id/rent — registra a locação de um veículo
router.patch("/:id/rent", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const result = service.rentVehicle(id);
    if (result.error === "NOT_FOUND") {
        return res.status(404).json({ message: "Veículo não encontrado para locação." });
    }
    if (result.error) {
        return res.status(400).json({ message: result.message });
    }

    res.status(200).json({
        message: `Veículo ${result.data.model} alugado com sucesso! Contrato de locação iniciado.`,
        data: result.data
    });
});

// PATCH /vehicle/:id/return — registra a devolução de um veículo com odômetro atualizado
router.patch("/:id/return", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const { mileage } = req.body || {};
    const result = service.returnVehicle(id, mileage);

    if (result.error === "NOT_FOUND") {
        return res.status(404).json({ message: "Veículo não encontrado para devolução." });
    }
    if (result.error) {
        return res.status(400).json({ message: result.message });
    }

    res.status(200).json({
        message: `Veículo ${result.data.model} devolvido com sucesso! Agora disponível para nova locação.`,
        data: result.data
    });
});

// DELETE /vehicle/:id — remoção do veículo da frota
router.delete("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).json({ message: "ID inválido! Informe um identificador numérico." });
    }

    const result = service.remove(id);
    if (result.error === "NOT_FOUND") {
        return res.status(404).json({ message: "Veículo não encontrado para exclusão." });
    }
    if (result.error === "IS_RENTED") {
        return res.status(400).json({ message: result.message });
    }

    res.status(200).json({ message: "Veículo removido da frota com sucesso!" });
});

module.exports = router;
