import express, { Express } from 'express';
import {
  manejadorErroresMiddleware,
  rutaNoEncontradaMiddleware,
} from './middlewares/error.middleware';
import { pedidosRutas } from './rutas/pedidos.rutas';

export function crearApp(): Express {
  const app = express();

  app.use(express.json());

  app.use('/pedidos', pedidosRutas);

  app.use(rutaNoEncontradaMiddleware);
  app.use(manejadorErroresMiddleware);

  return app;
}
