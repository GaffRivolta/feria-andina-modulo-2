import {
  CrearPedidoBody,
  ErrorApi,
  EstadoPedido,
  PedidoRespuesta,
  ServicioPedidos,
} from '../tipos/pedido.tipos';

/**
 * Crea un pedido en estado inicial "recibido" validando cooperativa, productos y stock en PostgreSQL.
 */
export async function crearPedido(_datos: CrearPedidoBody): Promise<PedidoRespuesta> {
  throw new ErrorApi(501, 'Servicio crearPedido pendiente de implementación');
}

/**
 * Obtiene un pedido por su identificador junto con su detalle histórico.
 */
export async function obtenerPedidoPorId(_id: number): Promise<PedidoRespuesta> {
  throw new ErrorApi(501, 'Servicio obtenerPedidoPorId pendiente de implementación');
}

/**
 * Actualiza el estado del pedido respetando la transición recibido -> preparado -> entregado.
 */
export async function cambiarEstadoPedido(
  _id: number,
  _nuevoEstado: EstadoPedido
): Promise<PedidoRespuesta> {
  throw new ErrorApi(501, 'Servicio cambiarEstadoPedido pendiente de implementación');
}

export const servicioPedidosPorDefecto: ServicioPedidos = {
  crearPedido,
  obtenerPedidoPorId,
  cambiarEstadoPedido,
};
