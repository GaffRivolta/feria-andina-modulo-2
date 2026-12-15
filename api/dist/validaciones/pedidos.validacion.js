"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validarIdPedido = validarIdPedido;
exports.validarCrearPedidoBody = validarCrearPedidoBody;
exports.validarCambiarEstadoBody = validarCambiarEstadoBody;
const pedido_tipos_1 = require("../tipos/pedido.tipos");
function esObjetoPlano(valor) {
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}
function validarEnteroPositivo(valor, campo) {
    if (typeof valor !== 'number' || !Number.isInteger(valor) || valor <= 0) {
        throw new pedido_tipos_1.ErrorApi(400, `El campo ${campo} debe ser un número entero positivo`);
    }
    return valor;
}
function validarTextoNoVacio(valor, campo) {
    if (typeof valor !== 'string' || valor.trim().length === 0) {
        throw new pedido_tipos_1.ErrorApi(400, `El campo ${campo} es obligatorio y no puede estar vacío`);
    }
    return valor.trim();
}
function esEstadoValido(valor) {
    return (typeof valor === 'string' &&
        pedido_tipos_1.ESTADOS_PEDIDO.includes(valor));
}
/**
 * Valida que el parámetro de ruta :id sea un entero positivo.
 */
function validarIdPedido(rawId) {
    if (!rawId || !/^\d+$/.test(rawId)) {
        throw new pedido_tipos_1.ErrorApi(400, 'El parámetro id debe ser un número entero positivo');
    }
    const id = Number(rawId);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new pedido_tipos_1.ErrorApi(400, 'El parámetro id debe ser un número entero positivo');
    }
    return id;
}
/**
 * Valida el body para POST /pedidos según el contrato de docs/api-pedidos.md.
 */
function validarCrearPedidoBody(body) {
    if (!esObjetoPlano(body)) {
        throw new pedido_tipos_1.ErrorApi(400, 'El cuerpo de la petición debe ser un objeto JSON válido');
    }
    const cooperativa_id = validarEnteroPositivo(body.cooperativa_id, 'cooperativa_id');
    const cliente_nombre = validarTextoNoVacio(body.cliente_nombre, 'cliente_nombre');
    const cliente_contacto = validarTextoNoVacio(body.cliente_contacto, 'cliente_contacto');
    const direccion_entrega = validarTextoNoVacio(body.direccion_entrega, 'direccion_entrega');
    if (!Array.isArray(body.detalle) || body.detalle.length === 0) {
        throw new pedido_tipos_1.ErrorApi(400, 'El campo detalle debe ser un arreglo con al menos un producto');
    }
    const productosVistos = new Set();
    const detalle = body.detalle.map((item, indice) => {
        if (!esObjetoPlano(item)) {
            throw new pedido_tipos_1.ErrorApi(400, `El elemento detalle[${indice}] debe ser un objeto válido`);
        }
        const producto_id = validarEnteroPositivo(item.producto_id, `detalle[${indice}].producto_id`);
        const cantidad = validarEnteroPositivo(item.cantidad, `detalle[${indice}].cantidad`);
        if (productosVistos.has(producto_id)) {
            throw new pedido_tipos_1.ErrorApi(400, `El producto_id ${producto_id} está duplicado en detalle`);
        }
        productosVistos.add(producto_id);
        return { producto_id, cantidad };
    });
    return {
        cooperativa_id,
        cliente_nombre,
        cliente_contacto,
        direccion_entrega,
        detalle,
    };
}
/**
 * Valida el body para PATCH /pedidos/:id/estado.
 */
function validarCambiarEstadoBody(body) {
    if (!esObjetoPlano(body)) {
        throw new pedido_tipos_1.ErrorApi(400, 'El cuerpo de la petición debe ser un objeto JSON válido');
    }
    if (!esEstadoValido(body.estado)) {
        throw new pedido_tipos_1.ErrorApi(400, `El campo estado debe ser uno de: ${pedido_tipos_1.ESTADOS_PEDIDO.join(', ')}`);
    }
    return { estado: body.estado };
}
