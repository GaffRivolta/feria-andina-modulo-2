"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rutaNoEncontradaMiddleware = rutaNoEncontradaMiddleware;
exports.manejadorErroresMiddleware = manejadorErroresMiddleware;
const pedido_tipos_1 = require("../tipos/pedido.tipos");
/**
 * Responde con 404 cuando ninguna ruta coincide con la petición.
 */
function rutaNoEncontradaMiddleware(_req, res) {
    res.status(404).json({ error: 'Ruta no encontrada' });
}
/**
 * Maneja errores de validación, dominio e inesperados manteniendo el formato { error: string }.
 */
function manejadorErroresMiddleware(err, _req, res, _next) {
    if (err instanceof pedido_tipos_1.ErrorApi) {
        res.status(err.statusCode).json({ error: err.message });
        return;
    }
    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
        res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
        return;
    }
    res.status(500).json({ error: 'Error interno del servidor' });
}
