# Prompt: Modelado de datos de cooperativas, productos y pedidos

## Prompt inicial

```text
Rol: Eres especialista en modelado de datos de sistemas informáticos.]

1. Haz el modelado de datos de cooperativas, productos y pedidos, con sus relaciones.
2. El proyecto es un sistema que permite hacer pedidos con productos de alguna cooperativa en específico. Los productos tienen stock.
3. Un pedido puede tener productos de una sola cooperativa.

Formato: En el chat devuélveme la explicación del modelo que armaste y pregúntame si me parece ok. Si te doy el ok (ya sea ahora, o finalizando otra iteración), quiero que guardes el prompt y (añadidos si hubo más iteraciones) en un archivo en docs/prompts/. Finalmente, guarda el modelo resultado y una explicación resumida pero consistente en el archivo docs/api-pedidos.md, en una sección llamada Modelo de Datos.
```

## Iteraciones y aprobación

- **Iteración 1:** Presentación de la propuesta de modelo relacional en PostgreSQL (`cooperativas`, `productos`, `pedidos`, `detalle_pedidos`).
- **Confirmación del usuario:**

```text
Me parece bien, guarda lo que pedí anteriormente, en los archivos mencionados.
```
