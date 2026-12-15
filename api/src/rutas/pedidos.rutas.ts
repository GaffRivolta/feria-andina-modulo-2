import { Router } from 'express';
import {
  cambiarEstadoPedidoControlador,
  crearPedidoControlador,
  obtenerPedidoControlador,
} from '../controladores/pedidos.controlador';

export const pedidosRutas = Router();

pedidosRutas.post('/', crearPedidoControlador);
pedidosRutas.get('/:id', obtenerPedidoControlador);
pedidosRutas.patch('/:id/estado', cambiarEstadoPedidoControlador);
