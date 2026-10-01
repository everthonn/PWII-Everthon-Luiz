/**
 * vehicleService.js
 * Serviço de gerenciamento da frota de veículos da Locadora DriveFleet.
 * Campos: id, model, brand, plate, category, dailyRate, mileage, year, status, createdAt, updatedAt
 */

let vehicles = [
    {
        id: 1,
        model: "Onix Plus 1.0 Turbo",
        brand: "Chevrolet",
        plate: "BRA2E19",
        category: "Sedan",
        dailyRate: 139.90,
        mileage: 18450,
        year: 2023,
        status: "DISPONIVEL",
        createdAt: new Date("2024-01-10").toISOString(),
        updatedAt: new Date("2024-01-10").toISOString()
    },
    {
        id: 2,
        model: "HB20 Vision 1.0",
        brand: "Hyundai",
        plate: "HYU3A44",
        category: "Hatch",
        dailyRate: 109.90,
        mileage: 32100,
        year: 2022,
        status: "ALUGADO",
        createdAt: new Date("2024-01-15").toISOString(),
        updatedAt: new Date("2024-02-01").toISOString()
    },
    {
        id: 3,
        model: "Corolla Cross XRE 2.0",
        brand: "Toyota",
        plate: "TOY7K88",
        category: "SUV",
        dailyRate: 259.90,
        mileage: 12400,
        year: 2024,
        status: "DISPONIVEL",
        createdAt: new Date("2024-02-10").toISOString(),
        updatedAt: new Date("2024-02-10").toISOString()
    },
    {
        id: 4,
        model: "Jeep Renegade Longitude 1.3 Turbo",
        brand: "Jeep",
        plate: "JEE9F12",
        category: "SUV",
        dailyRate: 219.90,
        mileage: 26800,
        year: 2023,
        status: "ALUGADO",
        createdAt: new Date("2024-02-20").toISOString(),
        updatedAt: new Date("2024-03-05").toISOString()
    },
    {
        id: 5,
        model: "Fiat Strada Freedom 1.3 CS",
        brand: "Fiat",
        plate: "FIA4C55",
        category: "Picape",
        dailyRate: 159.90,
        mileage: 41200,
        year: 2022,
        status: "DISPONIVEL",
        createdAt: new Date("2024-03-01").toISOString(),
        updatedAt: new Date("2024-03-01").toISOString()
    },
    {
        id: 6,
        model: "Volkswagen Polo Track 1.0",
        brand: "Volkswagen",
        plate: "POL1B99",
        category: "Hatch",
        dailyRate: 99.90,
        mileage: 15300,
        year: 2023,
        status: "DISPONIVEL",
        createdAt: new Date("2024-03-15").toISOString(),
        updatedAt: new Date("2024-03-15").toISOString()
    },
    {
        id: 7,
        model: "Toyota Hilux SRX 2.8 4x4",
        brand: "Toyota",
        plate: "HIL8D77",
        category: "Picape",
        dailyRate: 389.90,
        mileage: 38900,
        year: 2023,
        status: "DISPONIVEL",
        createdAt: new Date("2024-04-01").toISOString(),
        updatedAt: new Date("2024-04-01").toISOString()
    },
    {
        id: 8,
        model: "BYD Dolphin EV 100% Elétrico",
        brand: "BYD",
        plate: "BYD5E21",
        category: "Eletrico",
        dailyRate: 199.90,
        mileage: 8400,
        year: 2024,
        status: "DISPONIVEL",
        createdAt: new Date("2024-04-10").toISOString(),
        updatedAt: new Date("2024-04-10").toISOString()
    },
    {
        id: 9,
        model: "Nissan Kicks Advance 1.6 CVT",
        brand: "Nissan",
        plate: "NIS6H33",
        category: "SUV",
        dailyRate: 189.90,
        mileage: 51200,
        year: 2022,
        status: "MANUTENCAO",
        createdAt: new Date("2024-04-15").toISOString(),
        updatedAt: new Date("2024-05-02").toISOString()
    },
    {
        id: 10,
        model: "Honda Civic Touring 1.5 Turbo",
        brand: "Honda",
        plate: "CIV9G90",
        category: "Sedan",
        dailyRate: 279.90,
        mileage: 22100,
        year: 2023,
        status: "ALUGADO",
        createdAt: new Date("2024-05-01").toISOString(),
        updatedAt: new Date("2024-05-18").toISOString()
    }
];

let nextId = 11;

// ─── READ ──────────────────────────────────────────────────────────────────

function getAll({ category, brand, status, search, sort, order, page, limit } = {}) {
    let result = [...vehicles];

    // Filtro por categoria
    if (category) {
        const cat = category.toLowerCase();
        result = result.filter(v => v.category.toLowerCase() === cat);
    }

    // Filtro por marca
    if (brand) {
        const b = brand.toLowerCase();
        result = result.filter(v => v.brand.toLowerCase() === b);
    }

    // Filtro por status (DISPONIVEL, ALUGADO, MANUTENCAO)
    if (status) {
        const s = status.toUpperCase();
        result = result.filter(v => v.status.toUpperCase() === s);
    }

    // Busca textual parcial por modelo ou marca
    if (search) {
        const term = search.toLowerCase();
        result = result.filter(v =>
            v.model.toLowerCase().includes(term) ||
            v.brand.toLowerCase().includes(term) ||
            v.plate.toLowerCase().includes(term)
        );
    }

    // Ordenação dinâmica
    const validSortFields = ["model", "brand", "dailyRate", "mileage", "year", "category", "createdAt"];
    if (sort && validSortFields.includes(sort)) {
        const dir = order === "desc" ? -1 : 1;
        result.sort((a, b) => {
            if (a[sort] < b[sort]) return -1 * dir;
            if (a[sort] > b[sort]) return 1 * dir;
            return 0;
        });
    }

    // Paginação
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || result.length;
    const total = result.length;
    const totalPages = Math.ceil(total / limitNum) || 1;
    const start = (pageNum - 1) * limitNum;
    const paginated = result.slice(start, start + limitNum);

    return {
        data: paginated,
        pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages
        }
    };
}

function getById(id) {
    return vehicles.find(v => v.id === id) || null;
}

function existsByPlate(plate, excludeId = null) {
    const cleanPlate = plate.trim().toUpperCase();
    return vehicles.some(v => v.plate.toUpperCase() === cleanPlate && v.id !== excludeId);
}

// ─── WRITE ─────────────────────────────────────────────────────────────────

function create(data) {
    const now = new Date().toISOString();
    const validStatuses = ["DISPONIVEL", "ALUGADO", "MANUTENCAO"];
    const status = data.status && validStatuses.includes(data.status.toUpperCase())
        ? data.status.toUpperCase()
        : "DISPONIVEL";

    const vehicle = {
        id: nextId++,
        model: data.model.trim(),
        brand: data.brand.trim(),
        plate: data.plate.trim().toUpperCase(),
        category: data.category.trim(),
        dailyRate: parseFloat(Number(data.dailyRate).toFixed(2)),
        mileage: parseInt(data.mileage) || 0,
        year: parseInt(data.year),
        status,
        createdAt: now,
        updatedAt: now
    };
    vehicles.push(vehicle);
    return vehicle;
}

function update(id, data) {
    const index = vehicles.findIndex(v => v.id === id);
    if (index === -1) return null;

    const validStatuses = ["DISPONIVEL", "ALUGADO", "MANUTENCAO"];
    const status = data.status && validStatuses.includes(data.status.toUpperCase())
        ? data.status.toUpperCase()
        : vehicles[index].status;

    vehicles[index] = {
        id,
        model: data.model.trim(),
        brand: data.brand.trim(),
        plate: data.plate.trim().toUpperCase(),
        category: data.category.trim(),
        dailyRate: parseFloat(Number(data.dailyRate).toFixed(2)),
        mileage: parseInt(data.mileage) >= 0 ? parseInt(data.mileage) : vehicles[index].mileage,
        year: parseInt(data.year) || vehicles[index].year,
        status,
        createdAt: vehicles[index].createdAt,
        updatedAt: new Date().toISOString()
    };
    return vehicles[index];
}

function patch(id, data) {
    const vehicle = getById(id);
    if (!vehicle) return null;

    if (data.model !== undefined) vehicle.model = data.model.trim();
    if (data.brand !== undefined) vehicle.brand = data.brand.trim();
    if (data.plate !== undefined) vehicle.plate = data.plate.trim().toUpperCase();
    if (data.category !== undefined) vehicle.category = data.category.trim();
    if (data.dailyRate !== undefined) vehicle.dailyRate = parseFloat(Number(data.dailyRate).toFixed(2));
    if (data.mileage !== undefined) vehicle.mileage = parseInt(data.mileage);
    if (data.year !== undefined) vehicle.year = parseInt(data.year);

    if (data.status !== undefined) {
        const s = data.status.toUpperCase();
        if (["DISPONIVEL", "ALUGADO", "MANUTENCAO"].includes(s)) {
            vehicle.status = s;
        }
    }

    vehicle.updatedAt = new Date().toISOString();
    return vehicle;
}

// ─── REGRAS DE NEGÓCIO DE LOCADORA ──────────────────────────────────────────

function rentVehicle(id) {
    const vehicle = getById(id);
    if (!vehicle) return { error: "NOT_FOUND" };

    if (vehicle.status === "ALUGADO") {
        return { error: "ALREADY_RENTED", message: `O veículo ${vehicle.model} (${vehicle.plate}) já se encontra alugado.` };
    }

    if (vehicle.status === "MANUTENCAO") {
        return { error: "IN_MAINTENANCE", message: `O veículo ${vehicle.model} está em manutenção e não pode ser alugado no momento.` };
    }

    vehicle.status = "ALUGADO";
    vehicle.updatedAt = new Date().toISOString();
    return { success: true, data: vehicle };
}

function returnVehicle(id, newMileage) {
    const vehicle = getById(id);
    if (!vehicle) return { error: "NOT_FOUND" };

    if (vehicle.status !== "ALUGADO") {
        return { error: "NOT_RENTED", message: `O veículo ${vehicle.model} (${vehicle.plate}) não consta como alugado atualmente.` };
    }

    if (newMileage !== undefined && newMileage !== null) {
        const km = parseInt(newMileage);
        if (isNaN(km) || km < vehicle.mileage) {
            return {
                error: "INVALID_MILEAGE",
                message: `Quilometragem de devolução (${km} km) não pode ser inferior ao odômetro anterior (${vehicle.mileage} km).`
            };
        }
        vehicle.mileage = km;
    }

    vehicle.status = "DISPONIVEL";
    vehicle.updatedAt = new Date().toISOString();
    return { success: true, data: vehicle };
}

function remove(id) {
    const index = vehicles.findIndex(v => v.id === id);
    if (index === -1) return { error: "NOT_FOUND" };

    // Não permite excluir se o veículo estiver atualmente alugado
    if (vehicles[index].status === "ALUGADO") {
        return { error: "IS_RENTED", message: "Não é permitido excluir um veículo com contrato de locação ativo!" };
    }

    vehicles.splice(index, 1);
    return { success: true };
}

// ─── STATS ─────────────────────────────────────────────────────────────────

function getStats() {
    if (vehicles.length === 0) {
        return {
            total: 0,
            available: 0,
            rented: 0,
            maintenance: 0,
            occupancyRate: "0.0%",
            averageDailyRate: 0,
            mostExpensiveDaily: null,
            cheapestDaily: null,
            highestMileage: null,
            byCategory: {},
            byBrand: {}
        };
    }

    const available = vehicles.filter(v => v.status === "DISPONIVEL").length;
    const rented = vehicles.filter(v => v.status === "ALUGADO").length;
    const maintenance = vehicles.filter(v => v.status === "MANUTENCAO").length;
    const occupancyRate = ((rented / vehicles.length) * 100).toFixed(1) + "%";

    const totalDaily = vehicles.reduce((sum, v) => sum + v.dailyRate, 0);
    const averageDailyRate = parseFloat((totalDaily / vehicles.length).toFixed(2));

    const sortedByPrice = [...vehicles].sort((a, b) => b.dailyRate - a.dailyRate);
    const sortedByKm = [...vehicles].sort((a, b) => b.mileage - a.mileage);

    const byCategory = {};
    const byBrand = {};

    vehicles.forEach(v => {
        byCategory[v.category] = (byCategory[v.category] || 0) + 1;
        byBrand[v.brand] = (byBrand[v.brand] || 0) + 1;
    });

    return {
        total: vehicles.length,
        available,
        rented,
        maintenance,
        occupancyRate,
        averageDailyRate,
        mostExpensiveDaily: sortedByPrice[0],
        cheapestDaily: sortedByPrice[sortedByPrice.length - 1],
        highestMileage: sortedByKm[0],
        byCategory,
        byBrand
    };
}

// ─── CATEGORIES ────────────────────────────────────────────────────────────

function getDistinctCategories() {
    const set = new Set(vehicles.map(v => v.category));
    return [...set].sort();
}

module.exports = {
    getAll,
    getById,
    existsByPlate,
    create,
    update,
    patch,
    rentVehicle,
    returnVehicle,
    remove,
    getStats,
    getDistinctCategories
};
