# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Antigravity

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: Diseñar el modelado de datos relacional para `cooperativas`, `productos` (con `stock`) y `pedidos`, garantizando que un pedido solo contenga productos de una única cooperativa (`docs/prompts/1_modelado-datos-pedidos.md`).
- Qué revisé: La propuesta del diagrama ER y las tablas en PostgreSQL (`cooperativas`, `productos`, `pedidos`, `detalle_pedidos`), verificando la restricción compuesta `(id, cooperativa_id)` para asegurar una sola cooperativa por pedido, el `CHECK (stock >= 0)` y la copia de `precio_unitario` en el detalle antes de guardarlo en `docs/api-pedidos.md`.
- Qué corregí y por qué: No hubo.

### Paso 2 · Contrato de endpoints (MVP)
- Prompt: Definir el contrato de endpoints (`método`, `ruta`, `body`, `respuestas` y `errores` con código HTTP + `{ error: string }`) para crear un pedido, consultarlo y cambiar su estado, cubriendo el 100% del MVP sin agregar extras y respetando `AGENTS.md` (`docs/prompts/2_endpoints-pedidos.md`).
- Qué revisé: La tabla de endpoints propuesta (`POST /pedidos`, `GET /pedidos/:id`, `PATCH /pedidos/:id/estado`), los códigos de error y la máquina de estados inicial de cinco estados (`pendiente`, `confirmado`, `en_preparacion`, `entregado`, `cancelado`).
- Qué corregí y por qué: Reduje los estados del pedido a solo 3 (`recibido`, `preparado`, `entregado`) y limité las transiciones válidas al flujo lineal `recibido → preparado → entregado` porque era suficiente para el MVP; además pedí ajustar el estado inicial, las validaciones/errores del contrato y la lista de estados en `Modelo de Datos` de `docs/api-pedidos.md` para mantener consistencia.

### Paso 3 · Estructura backend en Express
- Prompt: Crear dentro de `api/` una estructura backend en Express simple de navegar (`rutas/`, `controladores/`, `servicios/`, `validaciones/`), respetando `AGENTS.md`, considerando Node `v22.13.0` y consultando antes de instalar dependencias nuevas (`docs/prompts/3_estructura-express.md`).
- Qué revisé: La distribución de carpetas y responsabilidades en `api/src/` (`app.ts`, `server.ts`, `config/`, `middlewares/`, `tipos/`, `rutas/`, `controladores/`, `servicios/`, `validaciones/`), el código generado en `api/src/controladores/pedidos.controlador.ts` y la lista mínima de dependencias propuesta (`express`, `pg`, `typescript`, `@types/express`, `@types/node`, `@types/pg`) evitando paquetes redundantes en Node 22.
- Qué corregí y por qué: No hubo.

### Paso 4 · Validaciones y Errores (Tests)
- Prompt: Implementar y ejecutar tests de los endpoints cubriendo caminos felices y errores del contrato usando `vitest` y/o `supertest`, respetando `AGENTS.md` (`docs/prompts/4_tests-endpoints-pedidos.md`).
- Qué revisé: La consulta previa sobre la factibilidad y autorización para instalar `vitest`, `supertest` y `@types/supertest` en `api/package.json`, el enfoque de pruebas HTTP sobre `crearApp` con `ServicioPedidos` mockeado (al estar pendiente la implementación en PostgreSQL) y la tabla de resultados con los 17 tests aprobados.
- Qué corregí y por qué: Ajusté el prompt respecto al borrador inicial para exigir explícitamente pruebas con `vitest` y/o `supertest` (en lugar de `node:test`) y validar primero si eran factibles, logrando tests HTTP más claros y directos sobre la aplicación Express.

## Una decisión que tomó el equipo (y no la IA)
- Reduje los estados del pedido a solo 3 (`recibido`, `preparado`, `entregado`) y limité las transiciones válidas al flujo lineal `recibido → preparado → entregado` porque era suficiente para el MVP. Ajusté el prompt respecto al borrador inicial para exigir explícitamente pruebas con `vitest` y/o `supertest` (en lugar de `node:test`).

## Qué skill usaría más y por qué
- La de refactor seguro. Fácil e intuible de aplicar y luego revisar. Mejora la base de código.