const express = require("express");
const vehicleRoutes = require("./routes/vehicleRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const logger = require("./middlewares/logger");

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globais
app.use(express.json());
app.use(logger);

// Rota raiz com apresentação e documentação rápida da API
app.get("/", (req, res) => {
    res.status(200).json({
        message: "🚗 Bem-vindo à API DriveFleet — Gestão de Frota e Locadora de Veículos!",
        tagline: "Mobilidade inteligente e controle simplificado da sua frota.",
        version: "2.0.0",
        endpoints: {
            vehicles: "/vehicle",
            categories: "/category",
            stats: "/vehicle/stats"
        },
        dica: "Use GET /vehicle?status=DISPONIVEL para listar veículos livres para locação!"
    });
});

// Rotas da aplicação
app.use("/vehicle", vehicleRoutes);
app.use("/category", categoryRoutes);

// 404 fallback
app.use((req, res) => {
    res.status(404).json({
        message: "Endpoint não encontrado na API DriveFleet"
    });
});

// Tratamento global de erros
app.use((err, req, res, next) => {
    console.error("[ERROR]", err.message);
    res.status(500).json({
        message: "Erro interno do servidor"
    });
});

app.listen(PORT, () => {
    console.log(`🚗 Servidor DriveFleet rodando em http://localhost:${PORT}`);
    console.log(`Ambiente: ${process.env.NODE_ENV || "development"}`);
});
