"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cambiarEstadoPedidoControlador = exports.obtenerPedidoControlador = exports.crearPedidoControlador = void 0;
exports.crearPedidosControladores = crearPedidosControladores;
const pedidos_servicio_1 = require("../servicios/pedidos.servicio");
const pedidos_validacion_1 = require("../validaciones/pedidos.validacion");
/**
 * Crea los controladores de pedidos usando el servicio inyectado (o el servicio por defecto).
 */
function crearPedidosControladores(servicio = pedidos_servicio_1.servicioPedidosPorDefecto) {
    return {
        async crearPedidoControlador(req, res, next) {
            try {
                const datosValidados = (0, pedidos_validacion_1.validarCrearPedidoBody)(req.body);
                const pedido = await servicio.crearPedido(datosValidados);
                res.status(201).json(pedido);
            }
            catch (error) {
                next(error);
            }
        },
        async obtenerPedidoControlador(req, res, next) {
            try {
                const id = (0, pedidos_validacion_1.validarIdPedido)(req.params.id);
                const pedido = await servicio.obtenerPedidoPorId(id);
                res.status(200).json(pedido);
            }
            catch (error) {
                next(error);
            }
        },
        async cambiarEstadoPedidoControlador(req, res, next) {
            try {
                const id = (0, pedidos_validacion_1.validarIdPedido)(req.params.id);
                const { estado } = (0, pedidos_validacion_1.validarCambiarEstadoBody)(req.body);
                const pedido = await servicio.cambiarEstadoPedido(id, estado);
                res.status(200).json(pedido);
            }
            catch (error) {
                next(error);
            }
        },
    };
}
({ crearPedidoControlador: exports.crearPedidoControlador, obtenerPedidoControlador: exports.obtenerPedidoControlador, cambiarEstadoPedidoControlador: exports.cambiarEstadoPedidoControlador } = crearPedidosControladores());
