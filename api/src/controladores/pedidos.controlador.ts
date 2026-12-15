import { NextFunction, Request, Response } from 'express';
import { servicioPedidosPorDefecto } from '../servicios/pedidos.servicio';
import { PedidoRespuesta, ServicioPedidos } from '../tipos/pedido.tipos';
import {
  validarCambiarEstadoBody,
  validarCrearPedidoBody,
  validarIdPedido,
} from '../validaciones/pedidos.validacion';

export interface PedidosControladores {
  crearPedidoControlador: (
    req: Request,
    res: Response<PedidoRespuesta>,
    next: NextFunction
  ) => Promise<void>;
  obtenerPedidoControlador: (
    req: Request<{ id: string }>,
    res: Response<PedidoRespuesta>,
    next: NextFunction
  ) => Promise<void>;
  cambiarEstadoPedidoControlador: (
    req: Request<{ id: string }>,
    res: Response<PedidoRespuesta>,
    next: NextFunction
  ) => Promise<void>;
}

/**
 * Crea los controladores de pedidos usando el servicio inyectado (o el servicio por defecto).
 */
export function crearPedidosControladores(
  servicio: ServicioPedidos = servicioPedidosPorDefecto
): PedidosControladores {
  return {
    async crearPedidoControlador(req, res, next) {
      try {
        const datosValidados = validarCrearPedidoBody(req.body);
        const pedido = await servicio.crearPedido(datosValidados);
        res.status(201).json(pedido);
      } catch (error) {
        next(error);
      }
    },

    async obtenerPedidoControlador(req, res, next) {
      try {
        const id = validarIdPedido(req.params.id);
        const pedido = await servicio.obtenerPedidoPorId(id);
        res.status(200).json(pedido);
      } catch (error) {
        next(error);
      }
    },

    async cambiarEstadoPedidoControlador(req, res, next) {
      try {
        const id = validarIdPedido(req.params.id);
        const { estado } = validarCambiarEstadoBody(req.body);
        const pedido = await servicio.cambiarEstadoPedido(id, estado);
        res.status(200).json(pedido);
      } catch (error) {
        next(error);
      }
    },
  };
}

export const {
  crearPedidoControlador,
  obtenerPedidoControlador,
  cambiarEstadoPedidoControlador,
} = crearPedidosControladores();
