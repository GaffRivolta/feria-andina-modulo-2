"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pedidosRutas = void 0;
exports.crearPedidosRutas = crearPedidosRutas;
const express_1 = require("express");
const pedidos_controlador_1 = require("../controladores/pedidos.controlador");
const pedidos_servicio_1 = require("../servicios/pedidos.servicio");
/**
 * Construye el enrutador de /pedidos con el servicio especificado.
 */
function crearPedidosRutas(servicio = pedidos_servicio_1.servicioPedidosPorDefecto) {
    const router = (0, express_1.Router)();
    const controladores = (0, pedidos_controlador_1.crearPedidosControladores)(servicio);
    router.post('/', controladores.crearPedidoControlador);
    router.get('/:id', controladores.obtenerPedidoControlador);
    router.patch('/:id/estado', controladores.cambiarEstadoPedidoControlador);
    return router;
}
exports.pedidosRutas = crearPedidosRutas();
