"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pedidosRutas = void 0;
const express_1 = require("express");
const pedidos_controlador_1 = require("../controladores/pedidos.controlador");
exports.pedidosRutas = (0, express_1.Router)();
exports.pedidosRutas.post('/', pedidos_controlador_1.crearPedidoControlador);
exports.pedidosRutas.get('/:id', pedidos_controlador_1.obtenerPedidoControlador);
exports.pedidosRutas.patch('/:id/estado', pedidos_controlador_1.cambiarEstadoPedidoControlador);
