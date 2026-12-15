import {
  CambiarEstadoPedidoBody,
  CrearPedidoBody,
  DetallePedidoEntrada,
  ESTADOS_PEDIDO,
  ErrorApi,
  EstadoPedido,
} from '../tipos/pedido.tipos';

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function validarEnteroPositivo(valor: unknown, campo: string): number {
  if (typeof valor !== 'number' || !Number.isInteger(valor) || valor <= 0) {
    throw new ErrorApi(400, `El campo ${campo} debe ser un número entero positivo`);
  }
  return valor;
}

function validarTextoNoVacio(valor: unknown, campo: string): string {
  if (typeof valor !== 'string' || valor.trim().length === 0) {
    throw new ErrorApi(400, `El campo ${campo} es obligatorio y no puede estar vacío`);
  }
  return valor.trim();
}

function esEstadoValido(valor: unknown): valor is EstadoPedido {
  return (
    typeof valor === 'string' &&
    (ESTADOS_PEDIDO as readonly string[]).includes(valor)
  );
}

/**
 * Valida que el parámetro de ruta :id sea un entero positivo.
 */
export function validarIdPedido(rawId: string | undefined): number {
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw new ErrorApi(400, 'El parámetro id debe ser un número entero positivo');
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ErrorApi(400, 'El parámetro id debe ser un número entero positivo');
  }
  return id;
}

/**
 * Valida el body para POST /pedidos según el contrato de docs/api-pedidos.md.
 */
export function validarCrearPedidoBody(body: unknown): CrearPedidoBody {
  if (!esObjetoPlano(body)) {
    throw new ErrorApi(400, 'El cuerpo de la petición debe ser un objeto JSON válido');
  }

  const cooperativa_id = validarEnteroPositivo(body.cooperativa_id, 'cooperativa_id');
  const cliente_nombre = validarTextoNoVacio(body.cliente_nombre, 'cliente_nombre');
  const cliente_contacto = validarTextoNoVacio(body.cliente_contacto, 'cliente_contacto');
  const direccion_entrega = validarTextoNoVacio(body.direccion_entrega, 'direccion_entrega');

  if (!Array.isArray(body.detalle) || body.detalle.length === 0) {
    throw new ErrorApi(400, 'El campo detalle debe ser un arreglo con al menos un producto');
  }

  const productosVistos = new Set<number>();
  const detalle: DetallePedidoEntrada[] = body.detalle.map((item, indice) => {
    if (!esObjetoPlano(item)) {
      throw new ErrorApi(400, `El elemento detalle[${indice}] debe ser un objeto válido`);
    }

    const producto_id = validarEnteroPositivo(item.producto_id, `detalle[${indice}].producto_id`);
    const cantidad = validarEnteroPositivo(item.cantidad, `detalle[${indice}].cantidad`);

    if (productosVistos.has(producto_id)) {
      throw new ErrorApi(400, `El producto_id ${producto_id} está duplicado en detalle`);
    }
    productosVistos.add(producto_id);

    return { producto_id, cantidad };
  });

  return {
    cooperativa_id,
    cliente_nombre,
    cliente_contacto,
    direccion_entrega,
    detalle,
  };
}

/**
 * Valida el body para PATCH /pedidos/:id/estado.
 */
export function validarCambiarEstadoBody(body: unknown): CambiarEstadoPedidoBody {
  if (!esObjetoPlano(body)) {
    throw new ErrorApi(400, 'El cuerpo de la petición debe ser un objeto JSON válido');
  }

  if (!esEstadoValido(body.estado)) {
    throw new ErrorApi(
      400,
      `El campo estado debe ser uno de: ${ESTADOS_PEDIDO.join(', ')}`
    );
  }

  return { estado: body.estado };
}
