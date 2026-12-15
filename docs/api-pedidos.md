# API de Pedidos

## Modelo de Datos

El modelo relacional para PostgreSQL resuelve la gestión de **cooperativas**, **productos** (con control de stock) y **pedidos**, garantizando a nivel de base de datos que cada pedido contenga únicamente productos pertenecientes a una sola cooperativa.

### Diagrama Entidad-Relación

```mermaid
erDiagram
    COOPERATIVAS ||--o{ PRODUCTOS : "ofrece"
    COOPERATIVAS ||--o{ PEDIDOS : "recibe"
    PEDIDOS ||--|{ DETALLE_PEDIDOS : "contiene"
    PRODUCTOS ||--o{ DETALLE_PEDIDOS : "figura_en"

    COOPERATIVAS {
        bigint id PK
        varchar nombre
        text descripcion
        varchar ubicacion
        varchar email
        varchar telefono
        boolean activa
        timestamptz creado_en
    }

    PRODUCTOS {
        bigint id PK
        bigint cooperativa_id FK
        varchar nombre
        text descripcion
        numeric precio_unitario
        integer stock
        varchar unidad_medida
        boolean activo
        timestamptz creado_en
        timestamptz actualizado_en
    }

    PEDIDOS {
        bigint id PK
        bigint cooperativa_id FK
        varchar estado
        varchar cliente_nombre
        varchar cliente_contacto
        text direccion_entrega
        numeric total
        timestamptz creado_en
        timestamptz actualizado_en
    }

    DETALLE_PEDIDOS {
        bigint id PK
        bigint pedido_id FK
        bigint cooperativa_id FK
        bigint producto_id FK
        integer cantidad
        numeric precio_unitario
        numeric subtotal
    }
```

### Tablas y Restricciones Principales

| Tabla | Descripción | Claves y Restricciones |
| --- | --- | --- |
| `cooperativas` | Productores o cooperativas que ofrecen productos en la feria. | `PK(id)`. Atributos: `nombre` (`NOT NULL`), `descripcion`, `ubicacion`, `email`, `telefono`, `activa` (`DEFAULT true`), `creado_en`. |
| `productos` | Artículos asociados a una cooperativa con precio y stock disponible. | `PK(id)`, `FK(cooperativa_id)` → `cooperativas(id)`, `UNIQUE(id, cooperativa_id)`, `CHECK(precio_unitario >= 0)`, `CHECK(stock >= 0)`. |
| `pedidos` | Cabecera de una orden de compra dirigida a una única cooperativa. | `PK(id)`, `FK(cooperativa_id)` → `cooperativas(id)`, `UNIQUE(id, cooperativa_id)`, `CHECK(total >= 0)`. Estados válidos: `recibido`, `preparado`, `entregado`. |
| `detalle_pedidos` | Líneas de productos incluidas en un pedido (resuelve la relación N:M entre `pedidos` y `productos`). | `PK(id)`, `UNIQUE(pedido_id, producto_id)`, `FK(pedido_id, cooperativa_id)` → `pedidos(id, cooperativa_id) ON DELETE CASCADE`, `FK(producto_id, cooperativa_id)` → `productos(id, cooperativa_id) ON DELETE RESTRICT`, `CHECK(cantidad > 0)`, `CHECK(precio_unitario >= 0)`. |

### Reglas de Integridad del Modelo

- **Un pedido pertenece a una sola cooperativa:** Las restricciones `UNIQUE(id, cooperativa_id)` en `pedidos` y `productos`, combinadas con las claves foráneas compuestas en `detalle_pedidos`, impiden estructuralmente mezclar productos de distintas cooperativas dentro de un mismo pedido.
- **Integridad de stock:** El `CHECK(stock >= 0)` en `productos` evita saldos negativos en base de datos; el descuento de stock al crear un pedido debe ejecutarse de forma transaccional.
- **Trazabilidad histórica de precios:** `detalle_pedidos.precio_unitario` almacena el valor vigente del producto al momento de la compra para que futuras actualizaciones de catálogo no modifiquen pedidos ya registrados, usando `NUMERIC(12, 2)` para precisión monetaria.

## Endpoints

El MVP expone únicamente los endpoints necesarios para crear un pedido, consultarlo y avanzar su estado siguiendo el flujo secuencial `recibido → preparado → entregado`. Todas las respuestas de error siguen el formato `{ error: string }`.

| Caso de uso | Método | Ruta | Body (Request) | Respuesta Exitosa | Errores (`HTTP` + `{ error: string }`) |
| --- | --- | --- | --- | --- | --- |
| **Crear un pedido** | `POST` | `/pedidos` | `{ cooperativa_id: number, cliente_nombre: string, cliente_contacto: string, direccion_entrega: string, detalle: Array<{ producto_id: number, cantidad: number }> }` | **`201 Created`**<br>`{ id, cooperativa_id, estado: "recibido", cliente_nombre, cliente_contacto, direccion_entrega, total, creado_en, actualizado_en, detalle: [{ id, producto_id, cantidad, precio_unitario, subtotal }] }` | **`400`**: Body inválido, campos requeridos faltantes o vacíos, `detalle` vacío, `cantidad <= 0` o no entera, o `producto_id` duplicado en `detalle`.<br>**`404`**: `cooperativa_id` o algún `producto_id` inexistente.<br>**`409`**: Cooperativa inactiva (`activa = false`), producto inactivo (`activo = false`), algún producto no pertenece a `cooperativa_id` o `stock` insuficiente.<br>**`500`**: Error interno al crear el pedido. |
| **Consultar un pedido** | `GET` | `/pedidos/:id` | *(Sin body)* | **`200 OK`**<br>`{ id, cooperativa_id, estado: "recibido" \| "preparado" \| "entregado", cliente_nombre, cliente_contacto, direccion_entrega, total, creado_en, actualizado_en, detalle: [{ id, producto_id, cantidad, precio_unitario, subtotal }] }` | **`400`**: Parámetro `:id` inválido (no es entero positivo).<br>**`404`**: Pedido no encontrado.<br>**`500`**: Error interno al consultar el pedido. |
| **Cambiar estado de un pedido** | `PATCH` | `/pedidos/:id/estado` | `{ estado: "recibido" \| "preparado" \| "entregado" }` | **`200 OK`**<br>`{ id, cooperativa_id, estado: "preparado" \| "entregado", cliente_nombre, cliente_contacto, direccion_entrega, total, creado_en, actualizado_en, detalle: [{ id, producto_id, cantidad, precio_unitario, subtotal }] }` | **`400`**: Parámetro `:id` inválido, falta `estado` o `estado` no pertenece a `"recibido" \| "preparado" \| "entregado"`.<br>**`404`**: Pedido no encontrado.<br>**`409`**: Transición de estado no permitida (solo se admite `recibido → preparado` y `preparado → entregado`).<br>**`500`**: Error interno al actualizar el estado. |

### Reglas Operativas del Contrato

- **Creación transaccional (`POST /pedidos`):** El pedido nace con `estado: "recibido"`. Dentro de una transacción se verifica que la cooperativa y los productos existan y estén activos, que todos pertenezcan a la misma `cooperativa_id`, que no existan `producto_id` duplicados en `detalle` y que haya stock suficiente para descontarlo antes de calcular `subtotal` y `total` con el `precio_unitario` vigente.
- **Consulta (`GET /pedidos/:id`):** Retorna la cabecera del pedido junto con su `detalle`, preservando los precios históricos registrados al momento de la creación.
- **Transición de estados (`PATCH /pedidos/:id/estado`):** Solo admite avanzar paso a paso en el flujo `recibido → preparado → entregado`. Cualquier salto, retroceso, repetición de estado o modificación sobre un pedido en estado `entregado` devuelve `409 Conflict`.

## Estructura en Express

El backend vive íntegramente dentro del directorio `api/` usando **Node.js (`v22.13.0`)**, **Express** y **TypeScript estricto** (sin uso de `any`), organizado en capas simples de navegar y con nombres de dominio en español.

### Árbol de Directorios

```text
api/
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   └── db.ts
    ├── middlewares/
    │   └── error.middleware.ts
    ├── tipos/
    │   └── pedido.tipos.ts
    ├── rutas/
    │   └── pedidos.rutas.ts
    ├── controladores/
    │   └── pedidos.controlador.ts
    ├── servicios/
    │   └── pedidos.servicio.ts
    └── validaciones/
        └── pedidos.validacion.ts
```

### Flujo de una Petición y Responsabilidad por Capa

1. **Punto de entrada (`src/server.ts` y `src/app.ts`):**
   - `server.ts` lee el puerto desde `process.env.PORT` (por defecto `3000`) e inicia el servidor HTTP.
   - `app.ts` construye la instancia de Express (`crearApp`), habilita el parseo de JSON (`express.json()`), monta el enrutador de pedidos en `/pedidos` y registra al final los middlewares de ruta no encontrada y manejo centralizado de errores.
   - Separar `crearApp` de `server.ts` permite probar la API sin necesidad de abrir un puerto real en cada test.

2. **Rutas (`src/rutas/pedidos.rutas.ts`):**
   - Declara únicamente los endpoints del contrato MVP:
     - `POST /` → creación de pedido.
     - `GET /:id` → consulta de pedido por ID.
     - `PATCH /:id/estado` → actualización secuencial del estado (`recibido → preparado → entregado`).

3. **Validaciones (`src/validaciones/pedidos.validacion.ts`):**
   - Valida parámetros de ruta (`validarIdPedido`) y cuerpos JSON (`validarCrearPedidoBody`, `validarCambiarEstadoBody`) en TypeScript puro, sin dependencias externas de validación.
   - Si algún campo obligatorio falta, tiene formato incorrecto, el `detalle` está vacío, repite `producto_id` o usa un `estado` inválido, lanza `ErrorApi(400, ...)` de inmediato.

4. **Controladores (`src/controladores/pedidos.controlador.ts`):**
   - Orquesta cada petición HTTP: invoca las validaciones, llama al servicio correspondiente, responde con el código HTTP definido en el contrato (`201` o `200`) y delega cualquier error al middleware global mediante `next(error)`.

5. **Servicios (`src/servicios/pedidos.servicio.ts`):**
   - Encapsula la lógica de negocio y la interacción transaccional con PostgreSQL (`crearPedido`, `obtenerPedidoPorId`, `cambiarEstadoPedido`).
   - Aquí se aplican las reglas de negocio del dominio: verificar que la cooperativa y los productos estén activos, que pertenezcan a una misma cooperativa, descontar stock de forma atómica y respetar el flujo `recibido → preparado → entregado`.

6. **Tipos, Configuración y Errores (`src/tipos/`, `src/config/`, `src/middlewares/`):**
   - `tipos/pedido.tipos.ts`: define los tipos estrictos del dominio (`EstadoPedido`, `TRANSICIONES_ESTADO_VALIDAS`, DTOs de entrada/salida) y la clase `ErrorApi` para errores HTTP controlados.
   - `config/db.ts`: exporta el `Pool` de PostgreSQL (`pg`) configurado mediante `process.env.DATABASE_URL`.
   - `middlewares/error.middleware.ts`: garantiza que todo error (400, 404, 409, 500 o JSON malformado) devuelva el formato uniforme `{ error: string }`.

### Decisiones Técnicas Asociadas a Node v22.13.0

- **Dependencias mínimas:** solo se utilizan `express` y `pg` en producción, más `typescript`, `vitest`, `supertest` y las definiciones `@types/*` (`@types/express`, `@types/node`, `@types/pg`, `@types/supertest`) en desarrollo.
- **Aprovechamiento nativo de Node 22:** se evitan dependencias extra como `dotenv` (Node soporta `--env-file=.env`) y `nodemon` (`node --watch`).
- **Scripts disponibles en `api/package.json`:** `npm run build` (`tsc`), `npm run lint` (`tsc --noEmit`), `npm run dev` (`node --watch dist/server.js`), `npm start` (`node dist/server.js`) y `npm test` (`vitest run`).

## Validaciones y Errores (Tests)

La suite de pruebas de contrato se encuentra en `api/src/tests/pedidos.test.ts` (configurada en `api/vitest.config.mts`) y utiliza **Vitest** junto con **Supertest** sobre `crearApp(servicioMock)`.

- **Alcance probado:** valida de extremo a extremo la capa HTTP de Express (`rutas`, `validaciones`, `controladores`, serialización JSON y `middlewares` de error `{ error: string }`), inyectando un mock tipado de `ServicioPedidos` (`vi.fn()`) mientras la capa de servicio en `src/servicios/pedidos.servicio.ts` permanece pendiente de implementación contra PostgreSQL.
- **Cobertura:** **17/17 tests aprobados** (`npm run build`, `npm run lint` y `npx vitest run --reporter=verbose` sin errores), cubriendo caminos felices y todos los códigos de error del contrato (`400`, `404`, `409` y `500`).

### Resultados de los Tests

| # | Endpoint | Caso probado | Tipo | HTTP | Resultado |
| --- | --- | --- | --- | --- | --- |
| 1 | `POST /pedidos` | Crea un pedido válido en estado `recibido` y normaliza textos (`.trim()`) | Camino feliz | `201` | PASS |
| 2 | `POST /pedidos` | JSON malformado o body no es un objeto plano (`[]`) | Error validación | `400` | PASS |
| 3 | `POST /pedidos` | Campos obligatorios faltantes/vacíos o `cooperativa_id` inválido | Error validación | `400` | PASS |
| 4 | `POST /pedidos` | `detalle` vacío, `cantidad <= 0` o decimal, o `producto_id` duplicado | Error validación | `400` | PASS |
| 5 | `POST /pedidos` | Cooperativa o producto inexistente (vía mock de servicio) | Error dominio | `404` | PASS |
| 6 | `POST /pedidos` | Cooperativa inactiva, producto inactivo, cooperativa distinta o stock insuficiente (vía mock de servicio) | Error negocio | `409` | PASS |
| 7 | `POST /pedidos` | Error inesperado en servicio al crear pedido | Error interno | `500` | PASS |
| 8 | `GET /pedidos/:id` | Devuelve cabecera y detalle histórico del pedido | Camino feliz | `200` | PASS |
| 9 | `GET /pedidos/:id` | Parámetro `:id` inválido (`abc`, `0`, `-4`, `1.5`) | Error validación | `400` | PASS |
| 10 | `GET /pedidos/:id` | Pedido inexistente (vía mock de servicio) | Error dominio | `404` | PASS |
| 11 | `GET /pedidos/:id` | Error inesperado en servicio al consultar | Error interno | `500` | PASS |
| 12 | `PATCH /pedidos/:id/estado` | Transición secuencial `recibido → preparado` y `preparado → entregado` | Camino feliz | `200` | PASS |
| 13 | `PATCH /pedidos/:id/estado` | `:id` inválido, falta `estado` o `estado` fuera del flujo (`pendiente`, `cancelado`, `123`) | Error validación | `400` | PASS |
| 14 | `PATCH /pedidos/:id/estado` | Pedido inexistente (vía mock de servicio) | Error dominio | `404` | PASS |
| 15 | `PATCH /pedidos/:id/estado` | Transición de estado no permitida (vía mock de servicio) | Error negocio | `409` | PASS |
| 16 | `PATCH /pedidos/:id/estado` | Error inesperado en servicio al actualizar estado | Error interno | `500` | PASS |
| 17 | `GET /inexistente` | Ruta no registrada devuelve `{ error: "Ruta no encontrada" }` | Error enrutamiento | `404` | PASS |
