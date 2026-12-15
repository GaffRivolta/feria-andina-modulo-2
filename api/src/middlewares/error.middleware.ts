import { NextFunction, Request, Response } from 'express';
import { ErrorApi, ErrorRespuesta } from '../tipos/pedido.tipos';

/**
 * Responde con 404 cuando ninguna ruta coincide con la petición.
 */
export function rutaNoEncontradaMiddleware(
  _req: Request,
  res: Response<ErrorRespuesta>
): void {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

/**
 * Maneja errores de validación, dominio e inesperados manteniendo el formato { error: string }.
 */
export function manejadorErroresMiddleware(
  err: unknown,
  _req: Request,
  res: Response<ErrorRespuesta>,
  _next: NextFunction
): void {
  if (err instanceof ErrorApi) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
    res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
    return;
  }

  res.status(500).json({ error: 'Error interno del servidor' });
}
