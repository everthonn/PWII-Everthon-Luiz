# 🚗 DriveFleet API — Gestão de Frota e Locadora de Veículos

API RESTful completa desenvolvida para a disciplina de **Programação Web III (PWIII)**. Permite gerenciar a frota de veículos de uma locadora, controlando contratos de locação, devoluções com odômetro, categorização e indicadores estatísticos de taxa de ocupação.

---

## 🚀 Como Executar

### Node.js + Express

```bash
cd "API Rest"
npm install
npm run dev
# ou
npm start
```

Servidor rodando em: `http://localhost:3000`

---

## 📌 Endpoints da API

### 1. Raiz e Apresentação
* **`GET /`** — Retorna dados da API, status e mapa de endpoints.

### 2. Veículos (`/vehicle`)
* **`GET /vehicle`** — Lista veículos cadastrados com suporte a filtros:
  * `?category=SUV` (Filtro por categoria)
  * `?brand=Toyota` (Filtro por marca)
  * `?status=DISPONIVEL` (Status: `DISPONIVEL`, `ALUGADO`, `MANUTENCAO`)
  * `?search=onix` (Busca textual por modelo, marca ou placa)
  * `?sort=dailyRate&order=desc` (Ordenação: `dailyRate`, `mileage`, `model`, `year`, `createdAt`)
  * `?page=1&limit=5` (Paginação)
* **`GET /vehicle/stats`** — Estatísticas da frota em tempo real:
  * Total de veículos, disponíveis, alugados e em manutenção
  * Taxa de ocupação da frota (% alugados)
  * Diária média e veículos mais caro / mais barato
  * Veículo com maior quilometragem
  * Agrupamento por categoria e por marca
* **`GET /vehicle/:id`** — Busca detalhada de um veículo pelo ID.
* **`POST /vehicle`** — Cadastra novo veículo na frota.
  * Validações: campos obrigatórios, placa única (409 Conflict), valores positivos.
* **`PUT /vehicle/:id`** — Atualização completa dos dados do veículo.
* **`PATCH /vehicle/:id`** — Atualização parcial dos campos informados.
* **`DELETE /vehicle/:id`** — Remove veículo da frota (bloqueado com 400 se o veículo estiver alugado).

### 3. Ações de Locação (Regras de Negócio)
* **`PATCH /vehicle/:id/rent`**
  * Aluga o veículo caso seu status atual seja `DISPONIVEL`.
  * Retorna erro 400 amigável caso já esteja alugado ou em manutenção.
* **`PATCH /vehicle/:id/return`**
  * Realiza a devolução do veículo, voltando seu status para `DISPONIVEL`.
  * Aceita opcionalmente `{ "mileage": 19500 }` para atualizar o odômetro (valida para não aceitar quilometragem inferior à anterior).

### 4. Categorias (`/category`)
* **`GET /category`** — Retorna a lista de categorias distintas presentes na frota (ex: *Hatch*, *Sedan*, *SUV*, *Picape*, *Eletrico*).

---

## 📝 Exemplo de Payload (POST / PUT)

```json
{
  "model": "Corolla Altis Hybrid",
  "brand": "Toyota",
  "plate": "BRA9X88",
  "category": "Sedan",
  "dailyRate": 289.90,
  "mileage": 11200,
  "year": 2024,
  "status": "DISPONIVEL"
}
```
