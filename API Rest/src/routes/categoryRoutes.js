const express = require("express");
const router = express.Router();
const service = require("../services/vehicleService");

// Lista todas as categorias de veículos da frota
router.get("/", (req, res) => {
    const categories = service.getDistinctCategories();
    res.status(200).json({
        message: "Categorias de veículos disponíveis na frota da DriveFleet",
        data: categories,
        total: categories.length
    });
});

module.exports = router;
