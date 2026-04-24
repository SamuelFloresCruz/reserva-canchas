# Sistema de Reserva de Canchas

Aplicacion web en React + Vite con una API en Node.js/Express conectada a PostgreSQL.

## Requisitos

- Node.js 18+
- pnpm
- PostgreSQL 14+

## Estructura principal

- `src/`: frontend React
- `backend/server.js`: API REST
- `backend/db/init.sql`: script de base de datos
- `backend/.env.example`: variables de entorno de ejemplo

## Instalacion

```bash
pnpm install
```

## Configurar PostgreSQL

1. Crear la base de datos:

```sql
CREATE DATABASE reserva_canchas;
```

2. Ejecutar el script SQL:

```bash
psql -U postgres -d reserva_canchas -f backend/db/init.sql
```

3. Crear variables de entorno para la API:

```bash
copy backend/.env.example backend/.env
```

Si usas otro usuario, password o puerto en PostgreSQL, edita `backend/.env`.

## Ejecutar el proyecto

Frontend:

```bash
pnpm dev
```

API (en otra terminal):

```bash
pnpm dev:api
```

La API queda en `http://localhost:4000`.

## Build de produccion

```bash
pnpm build
pnpm preview
```

## Endpoints API

- `GET /api/health`
- `GET /api/clientes`
- `GET /api/canchas`
- `GET /api/reservas?fecha=YYYY-MM-DD`
- `POST /api/reservas`

Payload esperado para crear reserva:

```json
{
  "clienteId": 1,
  "canchaId": 1,
  "fecha": "2026-04-24",
  "horarioInicio": "18:00",
  "horarioFin": "19:00",
  "monto": 50,
  "estadoPago": "pendiente"
}
```
# reserva-canchas
