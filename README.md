# Sistema web de pedidos para restaurantes — Cómo correrlo

Para entender qué hace el proyecto y cómo está construido, ver [`SOLUCION.md`](SOLUCION.md). Esta guía es solo para dejarlo corriendo en tu máquina.

## Requisitos

- **Node.js 18+**
- **MySQL** corriendo localmente (puerto `3306` por defecto) con un usuario que pueda crear bases de datos

## 1. Primera vez en esta máquina

Desde la carpeta raíz del proyecto:

```bash
npm run install:all
```

Esto instala las dependencias de `server/` y `client/`.

### Configurar el backend

Copia `server/.env.example` a `server/.env` y ajusta las credenciales de tu MySQL si no son las por defecto:

```env
PORT=4000
CORS_ORIGIN=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=restaurante_pedidos

JWT_SECRET=change_this_secret
JWT_EXPIRES_IN=8h
```

Crea la base de datos vacía (si no existe) y corre migraciones + datos demo:

```bash
cd server
npm run db:migrate
npm run db:seed
cd ..
```

Esto crea las tablas y siembra:
- Un usuario admin de prueba: **`admin@restaurante.com`** / **`Admin123!`**
- 4 categorías y 10 productos demo con precios en pesos colombianos

### Configurar el frontend

`client/.env` ya viene con los valores por defecto (apuntando al backend en `localhost:4000`):

```env
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

Solo necesitas cambiarlo si mueves el backend a otro puerto/host.

## 2. Levantar el proyecto

Desde la raíz:

```bash
npm run dev
```

Esto levanta **backend y frontend juntos**:

- Backend (API + Socket.IO): **http://localhost:4000**
- Frontend: **http://localhost:5173**

`Ctrl+C` para detener ambos.

Si prefieres levantarlos por separado (dos terminales):

```bash
npm run dev:server   # solo backend
npm run dev:client   # solo frontend
```

## 3. Usar la app

- **Cliente**: http://localhost:5173 — menú → carrito → confirmar pedido → código de seguimiento en `/pedido/:codigo`
- **Dashboard admin**: http://localhost:5173/admin/login con `admin@restaurante.com` / `Admin123!`

## Comandos útiles del backend (`server/`)

| Comando | Qué hace |
|---|---|
| `npm run db:migrate` | Aplica migraciones pendientes |
| `npm run db:migrate:undo` | Revierte la última migración |
| `npm run db:seed` | Vuelve a correr los seeders |
| `npm run db:seed:undo` | Borra los datos sembrados |
| `npm run db:reset` | Revierte todo, migra y siembra de nuevo (borra todos los datos) |

## Problemas comunes

- **`SequelizeConnectionRefusedError` / `ECONNREFUSED 127.0.0.1:3306`**: MySQL no está corriendo, o `DB_HOST`/`DB_PORT` en `server/.env` no apuntan a donde está.
- **`ER_BAD_DB_ERROR: Unknown database`**: falta crear la base de datos. Puedes hacerlo con cualquier cliente MySQL: `CREATE DATABASE restaurante_pedidos CHARACTER SET utf8mb4;`
- **El frontend carga pero no trae datos / da error de red**: confirma que el backend esté corriendo en el puerto de `VITE_API_URL` (por defecto `4000`) y que `CORS_ORIGIN` en `server/.env` coincida con la URL del frontend (por defecto `http://localhost:5173`).
- **La página de seguimiento no se actualiza sola al cambiar el estado**: revisa la consola del navegador — si el socket no conecta, usualmente es un problema de `VITE_SOCKET_URL` o de `CORS_ORIGIN`.
