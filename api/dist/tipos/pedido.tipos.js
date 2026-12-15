"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorApi = exports.TRANSICIONES_ESTADO_VALIDAS = exports.ESTADOS_PEDIDO = void 0;
exports.ESTADOS_PEDIDO = [
    'recibido',
    'preparado',
    'entregado',
];
exports.TRANSICIONES_ESTADO_VALIDAS = {
    recibido: ['preparado'],
    preparado: ['entregado'],
    entregado: [],
};
/**
 * Error controlado de la API con código HTTP asociado.
 */
class ErrorApi extends Error {
    statusCode;
    constructor(statusCode, message) {
        super(message);
        this.name = 'ErrorApi';
        this.statusCode = statusCode;
    }
}
exports.ErrorApi = ErrorApi;
