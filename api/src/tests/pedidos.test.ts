import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { crearApp } from '../app';
import {
  ErrorApi,
  PedidoRespuesta,
  ServicioPedidos,
} from '../tipos/pedido.tipos';

const pedidoEjemplo: PedidoRespuesta = {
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

function crearServicioMock(
  parcial: Partial<ServicioPedidos> = {}
): ServicioPedidos {
  return {
    crearPedido: vi.fn(async () => pedidoEjemplo),
    obtenerPedidoPorId: vi.fn(async () => pedidoEjemplo),
    cambiarEstadoPedido: vi.fn(async (id, nuevoEstado) => ({
      ...pedidoEjemplo,
      id,
      estado: nuevoEstado,
      actualizado_en: '2026-12-15T05:10:00.000Z',
    })),
    ...parcial,
  };
}

function esperarErrorFormatoContrato(body: unknown): void {
  expect(body).toEqual({
    error: expect.any(String),
  });
  expect((body as { error: string }).error.length).toBeGreaterThan(0);
}

describe('Contrato de endpoints /pedidos', () => {
  describe('POST /pedidos', () => {
    it('crea un pedido válido, responde 201 en estado recibido y normaliza textos', async () => {
      const crearPedidoMock = vi.fn(async () => pedidoEjemplo);
      const app = crearApp(crearServicioMock({ crearPedido: crearPedidoMock }));

      const res = await request(app)
        .post('/pedidos')
        .send({
          cooperativa_id: 10,
          cliente_nombre: '  Ana Quispe  ',
          cliente_contacto: ' ana@ejemplo.com ',
          direccion_entrega: ' Av. Los Andes 123 ',
          detalle: [{ producto_id: 5, cantidad: 2 }],
        });

      expect(res.status).toBe(201);
      expect(res.body).toEqual(pedidoEjemplo);
      expect(crearPedidoMock).toHaveBeenCalledTimes(1);
      expect(crearPedidoMock).toHaveBeenCalledWith({
        cooperativa_id: 10,
        cliente_nombre: 'Ana Quispe',
        cliente_contacto: 'ana@ejemplo.com',
        direccion_entrega: 'Av. Los Andes 123',
        detalle: [{ producto_id: 5, cantidad: 2 }],
      });
    });

    it('responde 400 cuando el JSON está malformado o el body no es un objeto plano', async () => {
      const crearPedidoMock = vi.fn();
      const app = crearApp(crearServicioMock({ crearPedido: crearPedidoMock }));

      const jsonMalformado = await request(app)
        .post('/pedidos')
        .set('Content-Type', 'application/json')
        .send('{ "cooperativa_id": ');

      expect(jsonMalformado.status).toBe(400);
      esperarErrorFormatoContrato(jsonMalformado.body);

      const cuerpoArreglo = await request(app).post('/pedidos').send([]);

      expect(cuerpoArreglo.status).toBe(400);
      esperarErrorFormatoContrato(cuerpoArreglo.body);
      expect(crearPedidoMock).not.toHaveBeenCalled();
    });

    it('responde 400 cuando faltan campos obligatorios, están vacíos o cooperativa_id es inválido', async () => {
      const crearPedidoMock = vi.fn();
      const app = crearApp(crearServicioMock({ crearPedido: crearPedidoMock }));

      const clienteVacio = await request(app)
        .post('/pedidos')
        .send({
          cooperativa_id: 10,
          cliente_nombre: '   ',
          cliente_contacto: 'ana@ejemplo.com',
          direccion_entrega: 'Av. Los Andes 123',
          detalle: [{ producto_id: 5, cantidad: 2 }],
        });

      expect(clienteVacio.status).toBe(400);
      esperarErrorFormatoContrato(clienteVacio.body);

      const cooperativaInvalida = await request(app)
        .post('/pedidos')
        .send({
          cooperativa_id: 0,
          cliente_nombre: 'Ana Quispe',
          cliente_contacto: 'ana@ejemplo.com',
          direccion_entrega: 'Av. Los Andes 123',
          detalle: [{ producto_id: 5, cantidad: 2 }],
        });

      expect(cooperativaInvalida.status).toBe(400);
      esperarErrorFormatoContrato(cooperativaInvalida.body);
      expect(crearPedidoMock).not.toHaveBeenCalled();
    });

    it('responde 400 cuando detalle está vacío, tiene cantidad <= 0/no entera o producto_id duplicado', async () => {
      const crearPedidoMock = vi.fn();
      const app = crearApp(crearServicioMock({ crearPedido: crearPedidoMock }));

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
        const res = await request(app).post('/pedidos').send(payload);
        expect(res.status).toBe(400);
        esperarErrorFormatoContrato(res.body);
      }

      expect(crearPedidoMock).not.toHaveBeenCalled();
    });

    it('responde 404 cuando la cooperativa o algún producto no existe', async () => {
      const appCoop = crearApp(
        crearServicioMock({
          crearPedido: vi.fn(async () => {
            throw new ErrorApi(404, 'Cooperativa no encontrada');
          }),
        })
      );

      const resCoop = await request(appCoop)
        .post('/pedidos')
        .send({
          cooperativa_id: 999,
          cliente_nombre: 'Ana Quispe',
          cliente_contacto: 'ana@ejemplo.com',
          direccion_entrega: 'Av. Los Andes 123',
          detalle: [{ producto_id: 5, cantidad: 1 }],
        });

      expect(resCoop.status).toBe(404);
      expect(resCoop.body).toEqual({ error: 'Cooperativa no encontrada' });

      const appProd = crearApp(
        crearServicioMock({
          crearPedido: vi.fn(async () => {
            throw new ErrorApi(404, 'Producto no encontrado');
          }),
        })
      );

      const resProd = await request(appProd)
        .post('/pedidos')
        .send({
          cooperativa_id: 10,
          cliente_nombre: 'Ana Quispe',
          cliente_contacto: 'ana@ejemplo.com',
          direccion_entrega: 'Av. Los Andes 123',
          detalle: [{ producto_id: 999, cantidad: 1 }],
        });

      expect(resProd.status).toBe(404);
      expect(resProd.body).toEqual({ error: 'Producto no encontrado' });
    });

    it('responde 409 ante cooperativa inactiva, producto inactivo, cooperativa distinta o stock insuficiente', async () => {
      const conflictos = [
        'La cooperativa se encuentra inactiva',
        'El producto se encuentra inactivo',
        'Todos los productos del pedido deben pertenecer a la misma cooperativa',
        'Stock insuficiente para el producto solicitado',
      ];

      for (const mensaje of conflictos) {
        const app = crearApp(
          crearServicioMock({
            crearPedido: vi.fn(async () => {
              throw new ErrorApi(409, mensaje);
            }),
          })
        );

        const res = await request(app)
          .post('/pedidos')
          .send({
            cooperativa_id: 10,
            cliente_nombre: 'Ana Quispe',
            cliente_contacto: 'ana@ejemplo.com',
            direccion_entrega: 'Av. Los Andes 123',
            detalle: [{ producto_id: 5, cantidad: 10 }],
          });

        expect(res.status).toBe(409);
        expect(res.body).toEqual({ error: mensaje });
      }
    });

    it('responde 500 ante un error inesperado al crear el pedido', async () => {
      const app = crearApp(
        crearServicioMock({
          crearPedido: vi.fn(async () => {
            throw new Error('Fallo de conexión con PostgreSQL');
          }),
        })
      );

      const res = await request(app)
        .post('/pedidos')
        .send({
          cooperativa_id: 10,
          cliente_nombre: 'Ana Quispe',
          cliente_contacto: 'ana@ejemplo.com',
          direccion_entrega: 'Av. Los Andes 123',
          detalle: [{ producto_id: 5, cantidad: 1 }],
        });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Error interno del servidor' });
    });
  });

  describe('GET /pedidos/:id', () => {
    it('devuelve el pedido y su detalle con 200', async () => {
      const obtenerMock = vi.fn(async () => pedidoEjemplo);
      const app = crearApp(crearServicioMock({ obtenerPedidoPorId: obtenerMock }));

      const res = await request(app).get('/pedidos/1');

      expect(res.status).toBe(200);
      expect(res.body).toEqual(pedidoEjemplo);
      expect(obtenerMock).toHaveBeenCalledWith(1);
    });

    it('responde 400 cuando el parámetro :id no es un entero positivo', async () => {
      const obtenerMock = vi.fn();
      const app = crearApp(crearServicioMock({ obtenerPedidoPorId: obtenerMock }));

      for (const idInvalido of ['abc', '0', '-4', '1.5']) {
        const res = await request(app).get(`/pedidos/${idInvalido}`);
        expect(res.status).toBe(400);
        esperarErrorFormatoContrato(res.body);
      }

      expect(obtenerMock).not.toHaveBeenCalled();
    });

    it('responde 404 cuando el pedido no existe', async () => {
      const app = crearApp(
        crearServicioMock({
          obtenerPedidoPorId: vi.fn(async () => {
            throw new ErrorApi(404, 'Pedido no encontrado');
          }),
        })
      );

      const res = await request(app).get('/pedidos/999');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Pedido no encontrado' });
    });

    it('responde 500 ante un error inesperado al consultar el pedido', async () => {
      const app = crearApp(
        crearServicioMock({
          obtenerPedidoPorId: vi.fn(async () => {
            throw new Error('Error inesperado en consulta');
          }),
        })
      );

      const res = await request(app).get('/pedidos/1');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Error interno del servidor' });
    });
  });

  describe('PATCH /pedidos/:id/estado', () => {
    it('permite avanzar de recibido a preparado y de preparado a entregado con 200', async () => {
      const cambiarMock = vi.fn(async (id: number, estado: PedidoRespuesta['estado']) => ({
        ...pedidoEjemplo,
        id,
        estado,
        actualizado_en: '2026-12-15T05:10:00.000Z',
      }));
      const app = crearApp(crearServicioMock({ cambiarEstadoPedido: cambiarMock }));

      const aPreparado = await request(app)
        .patch('/pedidos/1/estado')
        .send({ estado: 'preparado' });

      expect(aPreparado.status).toBe(200);
      expect(aPreparado.body.estado).toBe('preparado');

      const aEntregado = await request(app)
        .patch('/pedidos/1/estado')
        .send({ estado: 'entregado' });

      expect(aEntregado.status).toBe(200);
      expect(aEntregado.body.estado).toBe('entregado');
      expect(cambiarMock).toHaveBeenNthCalledWith(1, 1, 'preparado');
      expect(cambiarMock).toHaveBeenNthCalledWith(2, 1, 'entregado');
    });

    it('responde 400 cuando :id es inválido, falta estado o estado no pertenece al flujo', async () => {
      const cambiarMock = vi.fn();
      const app = crearApp(crearServicioMock({ cambiarEstadoPedido: cambiarMock }));

      const idInvalido = await request(app)
        .patch('/pedidos/no-num/estado')
        .send({ estado: 'preparado' });

      expect(idInvalido.status).toBe(400);
      esperarErrorFormatoContrato(idInvalido.body);

      const sinEstado = await request(app).patch('/pedidos/1/estado').send({});

      expect(sinEstado.status).toBe(400);
      esperarErrorFormatoContrato(sinEstado.body);

      for (const estadoInvalido of ['pendiente', 'cancelado', 123]) {
        const res = await request(app)
          .patch('/pedidos/1/estado')
          .send({ estado: estadoInvalido });
        expect(res.status).toBe(400);
        esperarErrorFormatoContrato(res.body);
      }

      expect(cambiarMock).not.toHaveBeenCalled();
    });

    it('responde 404 cuando el pedido no existe', async () => {
      const app = crearApp(
        crearServicioMock({
          cambiarEstadoPedido: vi.fn(async () => {
            throw new ErrorApi(404, 'Pedido no encontrado');
          }),
        })
      );

      const res = await request(app)
        .patch('/pedidos/999/estado')
        .send({ estado: 'preparado' });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Pedido no encontrado' });
    });

    it('responde 409 ante transiciones de estado no permitidas', async () => {
      const app = crearApp(
        crearServicioMock({
          cambiarEstadoPedido: vi.fn(async () => {
            throw new ErrorApi(
              409,
              'Transición de estado no permitida: solo se admite recibido -> preparado -> entregado'
            );
          }),
        })
      );

      const res = await request(app)
        .patch('/pedidos/1/estado')
        .send({ estado: 'entregado' });

      expect(res.status).toBe(409);
      esperarErrorFormatoContrato(res.body);
    });

    it('responde 500 ante un error inesperado al actualizar el estado', async () => {
      const app = crearApp(
        crearServicioMock({
          cambiarEstadoPedido: vi.fn(async () => {
            throw new Error('Error de transacción en PostgreSQL');
          }),
        })
      );

      const res = await request(app)
        .patch('/pedidos/1/estado')
        .send({ estado: 'preparado' });

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'Error interno del servidor' });
    });
  });

  describe('Rutas inexistentes', () => {
    it('responde 404 con { error: string } cuando la ruta no existe', async () => {
      const app = crearApp(crearServicioMock());

      const res = await request(app).get('/inexistente');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Ruta no encontrada' });
    });
  });
});
