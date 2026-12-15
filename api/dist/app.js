"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.crearApp = crearApp;
const express_1 = __importDefault(require("express"));
const error_middleware_1 = require("./middlewares/error.middleware");
const pedidos_rutas_1 = require("./rutas/pedidos.rutas");
function crearApp() {
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    app.use('/pedidos', pedidos_rutas_1.pedidosRutas);
    app.use(error_middleware_1.rutaNoEncontradaMiddleware);
    app.use(error_middleware_1.manejadorErroresMiddleware);
    return app;
}
