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
| `pedidos` | Cabecera de una orden de compra dirigida a una única cooperativa. | `PK(id)`, `FK(cooperativa_id)` → `cooperativas(id)`, `UNIQUE(id, cooperativa_id)`, `CHECK(total >= 0)`. Estados sugeridos: `pendiente`, `confirmado`, `en_preparacion`, `entregado`, `cancelado`. |
| `detalle_pedidos` | Líneas de productos incluidas en un pedido (resuelve la relación N:M entre `pedidos` y `productos`). | `PK(id)`, `UNIQUE(pedido_id, producto_id)`, `FK(pedido_id, cooperativa_id)` → `pedidos(id, cooperativa_id) ON DELETE CASCADE`, `FK(producto_id, cooperativa_id)` → `productos(id, cooperativa_id) ON DELETE RESTRICT`, `CHECK(cantidad > 0)`, `CHECK(precio_unitario >= 0)`. |

### Reglas de Integridad del Modelo

- **Un pedido pertenece a una sola cooperativa:** Las restricciones `UNIQUE(id, cooperativa_id)` en `pedidos` y `productos`, combinadas con las claves foráneas compuestas en `detalle_pedidos`, impiden estructuralmente mezclar productos de distintas cooperativas dentro de un mismo pedido.
- **Integridad de stock:** El `CHECK(stock >= 0)` en `productos` evita saldos negativos en base de datos; las operaciones de alta o cancelación de pedidos deben actualizar el stock de forma transaccional.
- **Trazabilidad histórica de precios:** `detalle_pedidos.precio_unitario` almacena el valor vigente del producto al momento de la compra para que futuras actualizaciones de catálogo no modifiquen pedidos ya registrados, usando `NUMERIC(12, 2)` para precisión monetaria.
