"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.crearPedidoControlador = crearPedidoControlador;
exports.obtenerPedidoControlador = obtenerPedidoControlador;
exports.cambiarEstadoPedidoControlador = cambiarEstadoPedidoControlador;
const pedidos_servicio_1 = require("../servicios/pedidos.servicio");
const pedidos_validacion_1 = require("../validaciones/pedidos.validacion");
/**
 * POST /pedidos
 */
async function crearPedidoControlador(req, res, next) {
    try {
        const datosValidados = (0, pedidos_validacion_1.validarCrearPedidoBody)(req.body);
        const pedido = await (0, pedidos_servicio_1.crearPedido)(datosValidados);
        res.status(201).json(pedido);
    }
    catch (error) {
        next(error);
    }
}
/**
 * GET /pedidos/:id
 */
async function obtenerPedidoControlador(req, res, next) {
    try {
        const id = (0, pedidos_validacion_1.validarIdPedido)(req.params.id);
        const pedido = await (0, pedidos_servicio_1.obtenerPedidoPorId)(id);
        res.status(200).json(pedido);
    }
    catch (error) {
        next(error);
    }
}
/**
 * PATCH /pedidos/:id/estado
 */
async function cambiarEstadoPedidoControlador(req, res, next) {
    try {
        const id = (0, pedidos_validacion_1.validarIdPedido)(req.params.id);
        const { estado } = (0, pedidos_validacion_1.validarCambiarEstadoBody)(req.body);
        const pedido = await (0, pedidos_servicio_1.cambiarEstadoPedido)(id, estado);
        res.status(200).json(pedido);
    }
    catch (error) {
        next(error);
    }
}
