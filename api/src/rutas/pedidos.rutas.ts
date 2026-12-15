import { Router } from 'express';
import { crearPedidosControladores } from '../controladores/pedidos.controlador';
import { servicioPedidosPorDefecto } from '../servicios/pedidos.servicio';
import { ServicioPedidos } from '../tipos/pedido.tipos';

/**
 * Construye el enrutador de /pedidos con el servicio especificado.
 */
export function crearPedidosRutas(
  servicio: ServicioPedidos = servicioPedidosPorDefecto
): Router {
  const router = Router();
  const controladores = crearPedidosControladores(servicio);

  router.post('/', controladores.crearPedidoControlador);
  router.get('/:id', controladores.obtenerPedidoControlador);
  router.patch('/:id/estado', controladores.cambiarEstadoPedidoControlador);

  return router;
}

export const pedidosRutas = crearPedidosRutas();
