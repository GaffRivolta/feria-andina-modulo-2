export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export const ESTADOS_PEDIDO: readonly EstadoPedido[] = [
  'recibido',
  'preparado',
  'entregado',
];

export const TRANSICIONES_ESTADO_VALIDAS: Record<EstadoPedido, readonly EstadoPedido[]> = {
  recibido: ['preparado'],
  preparado: ['entregado'],
  entregado: [],
};

export interface DetallePedidoEntrada {
  producto_id: number;
  cantidad: number;
}

export interface CrearPedidoBody {
  cooperativa_id: number;
  cliente_nombre: string;
  cliente_contacto: string;
  direccion_entrega: string;
  detalle: DetallePedidoEntrada[];
}

export interface CambiarEstadoPedidoBody {
  estado: EstadoPedido;
}

export interface DetallePedidoRespuesta {
  id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface PedidoRespuesta {
  id: number;
  cooperativa_id: number;
  estado: EstadoPedido;
  cliente_nombre: string;
  cliente_contacto: string;
  direccion_entrega: string;
  total: number;
  creado_en: string;
  actualizado_en: string;
  detalle: DetallePedidoRespuesta[];
}

export interface ErrorRespuesta {
  error: string;
}

export interface ServicioPedidos {
  crearPedido(datos: CrearPedidoBody): Promise<PedidoRespuesta>;
  obtenerPedidoPorId(id: number): Promise<PedidoRespuesta>;
  cambiarEstadoPedido(id: number, nuevoEstado: EstadoPedido): Promise<PedidoRespuesta>;
}

/**
 * Error controlado de la API con código HTTP asociado.
 */
export class ErrorApi extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = 'ErrorApi';
    this.statusCode = statusCode;
  }
}
