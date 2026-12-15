import express, { Express } from 'express';
import {
  manejadorErroresMiddleware,
  rutaNoEncontradaMiddleware,
} from './middlewares/error.middleware';
import { crearPedidosRutas } from './rutas/pedidos.rutas';
import { servicioPedidosPorDefecto } from './servicios/pedidos.servicio';
import { ServicioPedidos } from './tipos/pedido.tipos';

export function crearApp(
  servicioPedidos: ServicioPedidos = servicioPedidosPorDefecto
): Express {
  const app = express();

  app.use(express.json());

  app.use('/pedidos', crearPedidosRutas(servicioPedidos));

  app.use(rutaNoEncontradaMiddleware);
  app.use(manejadorErroresMiddleware);

  return app;
}
