"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicioPedidosPorDefecto = void 0;
exports.crearPedido = crearPedido;
exports.obtenerPedidoPorId = obtenerPedidoPorId;
exports.cambiarEstadoPedido = cambiarEstadoPedido;
const pedido_tipos_1 = require("../tipos/pedido.tipos");
/**
 * Crea un pedido en estado inicial "recibido" validando cooperativa, productos y stock en PostgreSQL.
 */
async function crearPedido(_datos) {
    throw new pedido_tipos_1.ErrorApi(501, 'Servicio crearPedido pendiente de implementación');
}
/**
 * Obtiene un pedido por su identificador junto con su detalle histórico.
 */
async function obtenerPedidoPorId(_id) {
    throw new pedido_tipos_1.ErrorApi(501, 'Servicio obtenerPedidoPorId pendiente de implementación');
}
/**
 * Actualiza el estado del pedido respetando la transición recibido -> preparado -> entregado.
 */
async function cambiarEstadoPedido(_id, _nuevoEstado) {
    throw new pedido_tipos_1.ErrorApi(501, 'Servicio cambiarEstadoPedido pendiente de implementación');
}
exports.servicioPedidosPorDefecto = {
    crearPedido,
    obtenerPedidoPorId,
    cambiarEstadoPedido,
};
