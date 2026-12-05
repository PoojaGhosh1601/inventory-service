# Inventory Service

A small REST API for inventory records, built with **Node.js, Express 5 and TypeScript**, documented with **Swagger**.
It is one of two independent projects: the **Booking Service** calls this API to check and update stock.

## Endpoints

| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/inventory` | Create a record | `201` + `Location` | `400` invalid, `409` SKU exists |
| `GET` | `/api/v1/inventory` | List records (`?sku=` filter) | `200` | |
| `GET` | `/api/v1/inventory/:id` | Get one record | `200` | `404` |
| `PUT` | `/api/v1/inventory/:id` | Update name, quantity, price, location (SKU is fixed) | `200` | `400`, `404` |
| `DELETE` | `/api/v1/inventory/:id` | Delete a record | `204` | `404` |
| `GET` | `/health` | Liveness | `200` | |

Swagger UI: **http://localhost:3001/api-docs** · OpenAPI JSON: `/api-docs.json`

Three demo records are loaded on start-up (`inv-001` laptop – 25 in stock, `inv-002` mouse – 150, `inv-003` monitor – 0).
Turn this off with `SEED_DATA=false`.

Errors always look like:

```json
{ "timestamp": "...", "status": 404, "error": "Not Found", "message": "Inventory item not found: x", "path": "/api/v1/inventory/x", "requestId": "..." }
```

## Project structure

```
inventory-service/
├── src/
│   ├── main.ts                      start-up and graceful shutdown
│   ├── app.ts                       composition root (wires everything together)
│   ├── config/                      environment variables, validated with zod
│   ├── controllers/                 Express routes (HTTP only)
│   ├── services/                    business rules
│   ├── repositories/                repository interface + in-memory adapter + demo data
│   ├── dto/                         request validation (zod)
│   ├── middleware/                  request id, request log, error handler
│   ├── docs/openapi.ts              Swagger / OpenAPI document
│   ├── errors.ts, logger.ts, http.ts
├── test/                            vitest + supertest
├── Dockerfile · .dockerignore · .gitignore · .env.example
└── package.json · tsconfig.json · vitest.config.ts
```

Data is stored **in memory** (lost on restart). The service only talks to the `InventoryRepository` interface, so a
database adapter (MongoDB, PostgreSQL...) can be added without touching the service or controller.

## Run locally

Requires Node.js 20.12+ (22 recommended).

```bash
npm install
npm run dev          # http://localhost:3001 with auto-reload
```

Production style: `npm run build && npm start`.

```bash
curl -X POST http://localhost:3001/api/v1/inventory -H 'Content-Type: application/json' \
  -d '{"sku":"KEYBOARD-MX","name":"Mechanical keyboard","quantity":40,"price":89.9,"location":"Warehouse A"}'
curl http://localhost:3001/api/v1/inventory
curl http://localhost:3001/api/v1/inventory/inv-001
curl -X PUT http://localhost:3001/api/v1/inventory/inv-001 -H 'Content-Type: application/json' \
  -d '{"name":"Laptop 15 inch","quantity":20,"price":1149.99,"location":"Warehouse A"}'
curl -X DELETE http://localhost:3001/api/v1/inventory/inv-002
```

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3001` | HTTP port |
| `SEED_DATA` | `true` | load demo records |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`, `silent` |
| `NODE_ENV` | `development` | |

Copy `.env.example` to `.env` to override values.

## Tests

```bash
npm test
```

## Docker

```bash
docker build -t inventory-service .
docker run --rm -p 3001:3001 inventory-service
```

The image is multi-stage (compile, then a small runtime image running as a non-root user) and has a health check on `/health`.
After the first `npm install`, commit the generated `package-lock.json` and change `npm install` to `npm ci` in the Dockerfile.

## Git

```bash
git init && git add . && git commit -m "Inventory service"
```

`.gitignore` already excludes `node_modules`, `dist`, `.env` and logs.
