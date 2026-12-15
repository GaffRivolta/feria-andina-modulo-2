# Prompt: Contrato de endpoints de pedidos (MVP)

## Prompt inicial

```text
Rol: Eres un desarrollador backend senior con sólidos conocimientos en node, express, typescript y javascript.

Basándote en la sección Modelos de Datos del archivo api-pedidos.md ubicado en docs/:

1. Haz el contrato de endpoints: método, ruta, body, respuestas y errores (código HTTP + { error: string }) para crear un pedido, consultarlo y cambiar su estado.
2. Las funcionalidades del punto 1 son el MVP. Los casos del MVP deben estar cubiertos al 100%, y no debes agregar cosas extra.
3. Respeta los lineamientos generales de AGENTS.md

Formato: Arma una tabla de los contratos de los endpoint en markdown y pregúntame si me parece ok. Si te doy el ok (ya sea ahora, o finalizando otra iteración), quiero que guardes el prompt (y añadidos si hubo más iteraciones) en un archivo en docs/prompts/. Finalmente, guarda la tabla resultado y una explicación resumida pero consistente en el archivo docs/api-pedidos.md, en una sección llamada Endpoints.
```

## Añadido (Iteración 2)

```text
Quiero que de momento los estados de los pedidos sean solo 3: recibido, preparado, entregado y que el único flujo o transición válida sea el flujo simple de recibido → preparado → entregado

Ajusta lo demás según este cambio que estoy proponiendo.

El formato de salida debe ser el mismo que en el prompt anterior
```

## Confirmación del usuario

```text
Me parece OK.
```
