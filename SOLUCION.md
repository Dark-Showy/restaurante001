# Sistema web de pedidos para restaurantes — Solución

Este documento explica **qué problema resuelve el proyecto y cómo está construido**. Para instrucciones de instalación y ejecución, ver [`README.md`](README.md).

## El problema

Un restaurante necesita dos cosas que hoy suelen hacerse a mano o por teléfono:

1. Que un cliente pueda ver el menú, armar un pedido y saber en qué va (pendiente, en preparación, listo...) sin tener que llamar a preguntar.
2. Que el restaurante tenga un panel para gestionar pedidos, productos, categorías, ver quiénes son sus clientes recurrentes y entender sus ventas.

## La solución

Una aplicación web con **dos frentes** que comparten la misma base de datos y API:

- **Página de cliente** (pública, sin necesidad de crear cuenta): menú por categorías → carrito → checkout como invitado → seguimiento del pedido en tiempo real con un código.
- **Dashboard administrativo** (protegido con login): gestión de pedidos, productos, categorías, clientes y estadísticas.

La actualización de estado del pedido es **en tiempo real** (Socket.IO): cuando el restaurante cambia el estado de un pedido en el dashboard, el cliente lo ve reflejado al instante en su página de seguimiento, sin recargar.

## Decisiones de diseño clave

- **El cliente pide como invitado, no se registra.** Solo da nombre y teléfono. Recibe un *tracking code* corto (ej. `TT3QC6Q9`) para consultar su pedido en `/pedido/:codigo`. Esto reduce fricción — nadie quiere crear una cuenta para pedir comida una vez.
- **Los precios nunca vienen del cliente.** Cuando se crea un pedido, el backend ignora cualquier precio que mande el navegador y recalcula todo (`unit_price`, `subtotal`, `total`) contra los precios reales en la base de datos. Esto evita que alguien manipule el `POST /orders` desde las herramientas de desarrollador del navegador para pagar menos.
- **"Clientes" no es una tabla propia.** En vez de duplicar datos de contacto en una tabla `Customer` separada (que se desincroniza fácil), el listado de clientes del dashboard se calcula agregando la tabla `Order` por `customer_phone` (nombre, cantidad de pedidos, total gastado, última visita). Un cliente *es* su historial de pedidos.
- **Autenticación solo para el staff.** JWT protege únicamente las rutas de administración (crear/editar productos, cambiar estado de pedidos, ver estadísticas). Las rutas de menú, crear pedido y seguimiento son públicas a propósito.
- **Moneda: pesos colombianos (COP).** Los precios se muestran sin decimales y con el formato `$ 32.000` (`Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' })`), porque en COP no se usan centavos en el día a día.

## Arquitectura

Monorepo con dos aplicaciones independientes que se comunican solo por HTTP/WebSocket (no comparten código ni proceso):

```
server/   Node.js + Express + Sequelize (MySQL) + Socket.IO + JWT
client/   React + Vite — página de cliente y dashboard admin
```

### Backend (`server/`)

- **Modelos** (`src/models/`): `User` (staff), `Category`, `Product`, `Order`, `OrderItem`. Las migraciones (`src/migrations/`) crean el esquema en MySQL vía `sequelize-cli`.
- **Controladores/rutas** (`src/controllers/`, `src/routes/`): un par por recurso. Las rutas de escritura (`POST`/`PUT`/`PATCH`/`DELETE`) exigen JWT vía `src/middleware/auth.js`; las de lectura pública (menú, tracking) no.
- **Sockets** (`src/sockets/`): al conectarse, un cliente se une a la room `order:<tracking_code>` (su propio pedido) o a la room `admin` (dashboard). El backend emite `order:created` y `order:status-updated` a esas rooms cuando corresponde — así cada quien recibe solo lo que le importa.
- **Seeders** (`src/seeders/`): crean un usuario admin de prueba y un menú demo, para poder probar la app sin cargar datos a mano.

### Frontend (`client/`)

- **`context/CartContext.jsx`**: el carrito vive en memoria + `localStorage`, así sobrevive si el cliente recarga la página antes de pagar.
- **`context/AuthContext.jsx`**: guarda el JWT del admin en `localStorage` y lo adjunta automáticamente a cada request (`api/client.js`, interceptor de axios).
- **`hooks/useSocket.js`**: hook compartido que abre un único socket y permite a cada página suscribirse a los eventos que le interesan.
- **`router/ProtectedRoute.jsx`**: redirige a `/admin/login` si no hay sesión válida, protegiendo todas las rutas `/admin/*`.
- Páginas cliente (`pages/client/`): `MenuPage`, `CartPage`, `OrderStatusPage`.
- Páginas admin (`pages/admin/`): `LoginPage`, `DashboardHome`, `OrdersPage`, `ProductsPage`, `CategoriesPage`, `ClientsPage`, `StatsPage`.

## Flujo típico de un pedido

1. Cliente entra a `/`, agrega productos al carrito (`MenuPage` → `CartContext`).
2. En `/carrito`, llena nombre/teléfono/tipo de pedido y confirma → `POST /api/orders`.
3. El backend valida productos y disponibilidad, recalcula precios en una transacción, genera el `tracking_code`, guarda el pedido y emite `order:created` a la room `admin`.
4. El cliente es redirigido a `/pedido/:trackingCode`, que se une a esa room y muestra el estado en vivo.
5. En el dashboard (`/admin/pedidos`, ya unido a la room `admin`), el pedido nuevo aparece automáticamente. El staff cambia su estado → `PATCH /api/orders/:id/status`.
6. El backend emite `order:status-updated` a `admin` y a `order:<trackingCode>` → la página del cliente se actualiza sola.

## API — resumen

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/categories` | No | Lista categorías (activas por defecto) |
| GET | `/api/products` | No | Lista productos, filtrable por `category_id` |
| POST | `/api/orders` | No | Crea un pedido como invitado, devuelve `tracking_code` |
| GET | `/api/orders/track/:trackingCode` | No | Consulta estado de un pedido |
| POST | `/api/auth/login` | No | Login de staff, devuelve JWT |
| POST/PUT/DELETE | `/api/categories`, `/api/products` | JWT | CRUD de menú |
| GET | `/api/orders` | JWT | Lista todos los pedidos |
| PATCH | `/api/orders/:id/status` | JWT | Cambia el estado de un pedido |
| GET | `/api/customers` | JWT | Clientes agregados desde los pedidos |
| GET | `/api/stats` | JWT | Métricas para el dashboard |

Para el detalle de instalación y ejecución, ver [`README.md`](README.md).
