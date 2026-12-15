import { NextFunction, Request, Response } from 'express';
import {
  cambiarEstadoPedido,
  crearPedido,
  obtenerPedidoPorId,
} from '../servicios/pedidos.servicio';
import { PedidoRespuesta } from '../tipos/pedido.tipos';
import {
  validarCambiarEstadoBody,
  validarCrearPedidoBody,
  validarIdPedido,
} from '../validaciones/pedidos.validacion';

/**
 * POST /pedidos
 */
export async function crearPedidoControlador(
  req: Request,
  res: Response<PedidoRespuesta>,
  next: NextFunction
): Promise<void> {
  try {
    const datosValidados = validarCrearPedidoBody(req.body);
    const pedido = await crearPedido(datosValidados);
    res.status(201).json(pedido);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /pedidos/:id
 */
export async function obtenerPedidoControlador(
  req: Request<{ id: string }>,
  res: Response<PedidoRespuesta>,
  next: NextFunction
): Promise<void> {
  try {
    const id = validarIdPedido(req.params.id);
    const pedido = await obtenerPedidoPorId(id);
    res.status(200).json(pedido);
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /pedidos/:id/estado
 */
export async function cambiarEstadoPedidoControlador(
  req: Request<{ id: string }>,
  res: Response<PedidoRespuesta>,
  next: NextFunction
): Promise<void> {
  try {
    const id = validarIdPedido(req.params.id);
    const { estado } = validarCambiarEstadoBody(req.body);
    const pedido = await cambiarEstadoPedido(id, estado);
    res.status(200).json(pedido);
  } catch (error) {
    next(error);
  }
}
