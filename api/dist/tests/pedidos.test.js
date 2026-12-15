"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const vitest_1 = require("vitest");
const app_1 = require("../app");
const pedido_tipos_1 = require("../tipos/pedido.tipos");
const pedidoEjemplo = {
    id: 1,
    cooperativa_id: 10,
    estado: 'recibido',
    cliente_nombre: 'Ana Quispe',
    cliente_contacto: 'ana@ejemplo.com',
    direccion_entrega: 'Av. Los Andes 123',
    total: 2500,
    creado_en: '2026-12-15T05:00:00.000Z',
    actualizado_en: '2026-12-15T05:00:00.000Z',
    detalle: [
        {
            id: 100,
            producto_id: 5,
            cantidad: 2,
            precio_unitario: 1250,
            subtotal: 2500,
        },
    ],
};
function crearServicioMock(parcial = {}) {
    return {
        crearPedido: vitest_1.vi.fn(async () => pedidoEjemplo),
        obtenerPedidoPorId: vitest_1.vi.fn(async () => pedidoEjemplo),
        cambiarEstadoPedido: vitest_1.vi.fn(async (id, nuevoEstado) => ({
            ...pedidoEjemplo,
            id,
            estado: nuevoEstado,
            actualizado_en: '2026-12-15T05:10:00.000Z',
        })),
        ...parcial,
    };
}
function esperarErrorFormatoContrato(body) {
    (0, vitest_1.expect)(body).toEqual({
        error: vitest_1.expect.any(String),
    });
    (0, vitest_1.expect)(body.error.length).toBeGreaterThan(0);
}
(0, vitest_1.describe)('Contrato de endpoints /pedidos', () => {
    (0, vitest_1.describe)('POST /pedidos', () => {
        (0, vitest_1.it)('crea un pedido válido, responde 201 en estado recibido y normaliza textos', async () => {
            const crearPedidoMock = vitest_1.vi.fn(async () => pedidoEjemplo);
            const app = (0, app_1.crearApp)(crearServicioMock({ crearPedido: crearPedidoMock }));
            const res = await (0, supertest_1.default)(app)
                .post('/pedidos')
                .send({
                cooperativa_id: 10,
                cliente_nombre: '  Ana Quispe  ',
                cliente_contacto: ' ana@ejemplo.com ',
                direccion_entrega: ' Av. Los Andes 123 ',
                detalle: [{ producto_id: 5, cantidad: 2 }],
            });
            (0, vitest_1.expect)(res.status).toBe(201);
            (0, vitest_1.expect)(res.body).toEqual(pedidoEjemplo);
            (0, vitest_1.expect)(crearPedidoMock).toHaveBeenCalledTimes(1);
            (0, vitest_1.expect)(crearPedidoMock).toHaveBeenCalledWith({
                cooperativa_id: 10,
                cliente_nombre: 'Ana Quispe',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 5, cantidad: 2 }],
            });
        });
        (0, vitest_1.it)('responde 400 cuando el JSON está malformado o el body no es un objeto plano', async () => {
            const crearPedidoMock = vitest_1.vi.fn();
            const app = (0, app_1.crearApp)(crearServicioMock({ crearPedido: crearPedidoMock }));
            const jsonMalformado = await (0, supertest_1.default)(app)
                .post('/pedidos')
                .set('Content-Type', 'application/json')
                .send('{ "cooperativa_id": ');
            (0, vitest_1.expect)(jsonMalformado.status).toBe(400);
            esperarErrorFormatoContrato(jsonMalformado.body);
            const cuerpoArreglo = await (0, supertest_1.default)(app).post('/pedidos').send([]);
            (0, vitest_1.expect)(cuerpoArreglo.status).toBe(400);
            esperarErrorFormatoContrato(cuerpoArreglo.body);
            (0, vitest_1.expect)(crearPedidoMock).not.toHaveBeenCalled();
        });
        (0, vitest_1.it)('responde 400 cuando faltan campos obligatorios, están vacíos o cooperativa_id es inválido', async () => {
            const crearPedidoMock = vitest_1.vi.fn();
            const app = (0, app_1.crearApp)(crearServicioMock({ crearPedido: crearPedidoMock }));
            const clienteVacio = await (0, supertest_1.default)(app)
                .post('/pedidos')
                .send({
                cooperativa_id: 10,
                cliente_nombre: '   ',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 5, cantidad: 2 }],
            });
            (0, vitest_1.expect)(clienteVacio.status).toBe(400);
            esperarErrorFormatoContrato(clienteVacio.body);
            const cooperativaInvalida = await (0, supertest_1.default)(app)
                .post('/pedidos')
                .send({
                cooperativa_id: 0,
                cliente_nombre: 'Ana Quispe',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 5, cantidad: 2 }],
            });
            (0, vitest_1.expect)(cooperativaInvalida.status).toBe(400);
            esperarErrorFormatoContrato(cooperativaInvalida.body);
            (0, vitest_1.expect)(crearPedidoMock).not.toHaveBeenCalled();
        });
        (0, vitest_1.it)('responde 400 cuando detalle está vacío, tiene cantidad <= 0/no entera o producto_id duplicado', async () => {
            const crearPedidoMock = vitest_1.vi.fn();
            const app = (0, app_1.crearApp)(crearServicioMock({ crearPedido: crearPedidoMock }));
            const payloadsInvalidos = [
                {
                    cooperativa_id: 10,
                    cliente_nombre: 'Ana Quispe',
                    cliente_contacto: 'ana@ejemplo.com',
                    direccion_entrega: 'Av. Los Andes 123',
                    detalle: [],
                },
                {
                    cooperativa_id: 10,
                    cliente_nombre: 'Ana Quispe',
                    cliente_contacto: 'ana@ejemplo.com',
                    direccion_entrega: 'Av. Los Andes 123',
                    detalle: [{ producto_id: 5, cantidad: 0 }],
                },
                {
                    cooperativa_id: 10,
                    cliente_nombre: 'Ana Quispe',
                    cliente_contacto: 'ana@ejemplo.com',
                    direccion_entrega: 'Av. Los Andes 123',
                    detalle: [{ producto_id: 5, cantidad: 1.5 }],
                },
                {
                    cooperativa_id: 10,
                    cliente_nombre: 'Ana Quispe',
                    cliente_contacto: 'ana@ejemplo.com',
                    direccion_entrega: 'Av. Los Andes 123',
                    detalle: [
                        { producto_id: 5, cantidad: 1 },
                        { producto_id: 5, cantidad: 2 },
                    ],
                },
            ];
            for (const payload of payloadsInvalidos) {
                const res = await (0, supertest_1.default)(app).post('/pedidos').send(payload);
                (0, vitest_1.expect)(res.status).toBe(400);
                esperarErrorFormatoContrato(res.body);
            }
            (0, vitest_1.expect)(crearPedidoMock).not.toHaveBeenCalled();
        });
        (0, vitest_1.it)('responde 404 cuando la cooperativa o algún producto no existe', async () => {
            const appCoop = (0, app_1.crearApp)(crearServicioMock({
                crearPedido: vitest_1.vi.fn(async () => {
                    throw new pedido_tipos_1.ErrorApi(404, 'Cooperativa no encontrada');
                }),
            }));
            const resCoop = await (0, supertest_1.default)(appCoop)
                .post('/pedidos')
                .send({
                cooperativa_id: 999,
                cliente_nombre: 'Ana Quispe',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 5, cantidad: 1 }],
            });
            (0, vitest_1.expect)(resCoop.status).toBe(404);
            (0, vitest_1.expect)(resCoop.body).toEqual({ error: 'Cooperativa no encontrada' });
            const appProd = (0, app_1.crearApp)(crearServicioMock({
                crearPedido: vitest_1.vi.fn(async () => {
                    throw new pedido_tipos_1.ErrorApi(404, 'Producto no encontrado');
                }),
            }));
            const resProd = await (0, supertest_1.default)(appProd)
                .post('/pedidos')
                .send({
                cooperativa_id: 10,
                cliente_nombre: 'Ana Quispe',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 999, cantidad: 1 }],
            });
            (0, vitest_1.expect)(resProd.status).toBe(404);
            (0, vitest_1.expect)(resProd.body).toEqual({ error: 'Producto no encontrado' });
        });
        (0, vitest_1.it)('responde 409 ante cooperativa inactiva, producto inactivo, cooperativa distinta o stock insuficiente', async () => {
            const conflictos = [
                'La cooperativa se encuentra inactiva',
                'El producto se encuentra inactivo',
                'Todos los productos del pedido deben pertenecer a la misma cooperativa',
                'Stock insuficiente para el producto solicitado',
            ];
            for (const mensaje of conflictos) {
                const app = (0, app_1.crearApp)(crearServicioMock({
                    crearPedido: vitest_1.vi.fn(async () => {
                        throw new pedido_tipos_1.ErrorApi(409, mensaje);
                    }),
                }));
                const res = await (0, supertest_1.default)(app)
                    .post('/pedidos')
                    .send({
                    cooperativa_id: 10,
                    cliente_nombre: 'Ana Quispe',
                    cliente_contacto: 'ana@ejemplo.com',
                    direccion_entrega: 'Av. Los Andes 123',
                    detalle: [{ producto_id: 5, cantidad: 10 }],
                });
                (0, vitest_1.expect)(res.status).toBe(409);
                (0, vitest_1.expect)(res.body).toEqual({ error: mensaje });
            }
        });
        (0, vitest_1.it)('responde 500 ante un error inesperado al crear el pedido', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                crearPedido: vitest_1.vi.fn(async () => {
                    throw new Error('Fallo de conexión con PostgreSQL');
                }),
            }));
            const res = await (0, supertest_1.default)(app)
                .post('/pedidos')
                .send({
                cooperativa_id: 10,
                cliente_nombre: 'Ana Quispe',
                cliente_contacto: 'ana@ejemplo.com',
                direccion_entrega: 'Av. Los Andes 123',
                detalle: [{ producto_id: 5, cantidad: 1 }],
            });
            (0, vitest_1.expect)(res.status).toBe(500);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Error interno del servidor' });
        });
    });
    (0, vitest_1.describe)('GET /pedidos/:id', () => {
        (0, vitest_1.it)('devuelve el pedido y su detalle con 200', async () => {
            const obtenerMock = vitest_1.vi.fn(async () => pedidoEjemplo);
            const app = (0, app_1.crearApp)(crearServicioMock({ obtenerPedidoPorId: obtenerMock }));
            const res = await (0, supertest_1.default)(app).get('/pedidos/1');
            (0, vitest_1.expect)(res.status).toBe(200);
            (0, vitest_1.expect)(res.body).toEqual(pedidoEjemplo);
            (0, vitest_1.expect)(obtenerMock).toHaveBeenCalledWith(1);
        });
        (0, vitest_1.it)('responde 400 cuando el parámetro :id no es un entero positivo', async () => {
            const obtenerMock = vitest_1.vi.fn();
            const app = (0, app_1.crearApp)(crearServicioMock({ obtenerPedidoPorId: obtenerMock }));
            for (const idInvalido of ['abc', '0', '-4', '1.5']) {
                const res = await (0, supertest_1.default)(app).get(`/pedidos/${idInvalido}`);
                (0, vitest_1.expect)(res.status).toBe(400);
                esperarErrorFormatoContrato(res.body);
            }
            (0, vitest_1.expect)(obtenerMock).not.toHaveBeenCalled();
        });
        (0, vitest_1.it)('responde 404 cuando el pedido no existe', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                obtenerPedidoPorId: vitest_1.vi.fn(async () => {
                    throw new pedido_tipos_1.ErrorApi(404, 'Pedido no encontrado');
                }),
            }));
            const res = await (0, supertest_1.default)(app).get('/pedidos/999');
            (0, vitest_1.expect)(res.status).toBe(404);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Pedido no encontrado' });
        });
        (0, vitest_1.it)('responde 500 ante un error inesperado al consultar el pedido', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                obtenerPedidoPorId: vitest_1.vi.fn(async () => {
                    throw new Error('Error inesperado en consulta');
                }),
            }));
            const res = await (0, supertest_1.default)(app).get('/pedidos/1');
            (0, vitest_1.expect)(res.status).toBe(500);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Error interno del servidor' });
        });
    });
    (0, vitest_1.describe)('PATCH /pedidos/:id/estado', () => {
        (0, vitest_1.it)('permite avanzar de recibido a preparado y de preparado a entregado con 200', async () => {
            const cambiarMock = vitest_1.vi.fn(async (id, estado) => ({
                ...pedidoEjemplo,
                id,
                estado,
                actualizado_en: '2026-12-15T05:10:00.000Z',
            }));
            const app = (0, app_1.crearApp)(crearServicioMock({ cambiarEstadoPedido: cambiarMock }));
            const aPreparado = await (0, supertest_1.default)(app)
                .patch('/pedidos/1/estado')
                .send({ estado: 'preparado' });
            (0, vitest_1.expect)(aPreparado.status).toBe(200);
            (0, vitest_1.expect)(aPreparado.body.estado).toBe('preparado');
            const aEntregado = await (0, supertest_1.default)(app)
                .patch('/pedidos/1/estado')
                .send({ estado: 'entregado' });
            (0, vitest_1.expect)(aEntregado.status).toBe(200);
            (0, vitest_1.expect)(aEntregado.body.estado).toBe('entregado');
            (0, vitest_1.expect)(cambiarMock).toHaveBeenNthCalledWith(1, 1, 'preparado');
            (0, vitest_1.expect)(cambiarMock).toHaveBeenNthCalledWith(2, 1, 'entregado');
        });
        (0, vitest_1.it)('responde 400 cuando :id es inválido, falta estado o estado no pertenece al flujo', async () => {
            const cambiarMock = vitest_1.vi.fn();
            const app = (0, app_1.crearApp)(crearServicioMock({ cambiarEstadoPedido: cambiarMock }));
            const idInvalido = await (0, supertest_1.default)(app)
                .patch('/pedidos/no-num/estado')
                .send({ estado: 'preparado' });
            (0, vitest_1.expect)(idInvalido.status).toBe(400);
            esperarErrorFormatoContrato(idInvalido.body);
            const sinEstado = await (0, supertest_1.default)(app).patch('/pedidos/1/estado').send({});
            (0, vitest_1.expect)(sinEstado.status).toBe(400);
            esperarErrorFormatoContrato(sinEstado.body);
            for (const estadoInvalido of ['pendiente', 'cancelado', 123]) {
                const res = await (0, supertest_1.default)(app)
                    .patch('/pedidos/1/estado')
                    .send({ estado: estadoInvalido });
                (0, vitest_1.expect)(res.status).toBe(400);
                esperarErrorFormatoContrato(res.body);
            }
            (0, vitest_1.expect)(cambiarMock).not.toHaveBeenCalled();
        });
        (0, vitest_1.it)('responde 404 cuando el pedido no existe', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                cambiarEstadoPedido: vitest_1.vi.fn(async () => {
                    throw new pedido_tipos_1.ErrorApi(404, 'Pedido no encontrado');
                }),
            }));
            const res = await (0, supertest_1.default)(app)
                .patch('/pedidos/999/estado')
                .send({ estado: 'preparado' });
            (0, vitest_1.expect)(res.status).toBe(404);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Pedido no encontrado' });
        });
        (0, vitest_1.it)('responde 409 ante transiciones de estado no permitidas', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                cambiarEstadoPedido: vitest_1.vi.fn(async () => {
                    throw new pedido_tipos_1.ErrorApi(409, 'Transición de estado no permitida: solo se admite recibido -> preparado -> entregado');
                }),
            }));
            const res = await (0, supertest_1.default)(app)
                .patch('/pedidos/1/estado')
                .send({ estado: 'entregado' });
            (0, vitest_1.expect)(res.status).toBe(409);
            esperarErrorFormatoContrato(res.body);
        });
        (0, vitest_1.it)('responde 500 ante un error inesperado al actualizar el estado', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock({
                cambiarEstadoPedido: vitest_1.vi.fn(async () => {
                    throw new Error('Error de transacción en PostgreSQL');
                }),
            }));
            const res = await (0, supertest_1.default)(app)
                .patch('/pedidos/1/estado')
                .send({ estado: 'preparado' });
            (0, vitest_1.expect)(res.status).toBe(500);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Error interno del servidor' });
        });
    });
    (0, vitest_1.describe)('Rutas inexistentes', () => {
        (0, vitest_1.it)('responde 404 con { error: string } cuando la ruta no existe', async () => {
            const app = (0, app_1.crearApp)(crearServicioMock());
            const res = await (0, supertest_1.default)(app).get('/inexistente');
            (0, vitest_1.expect)(res.status).toBe(404);
            (0, vitest_1.expect)(res.body).toEqual({ error: 'Ruta no encontrada' });
        });
    });
});
