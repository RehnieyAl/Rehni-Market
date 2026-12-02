# Guion del simulacro cruzado — RehniMarket

> Basado en `bc-implantacion/bootcamp/week-09-aceptacion_y_entrega_formal/1-teoria/02-simulacro-cruzado.md`
> y `3-proyecto/README.md` (pasos 1 a 5). Lo prepara quien entrega; los tiempos, desviaciones y
> el resultado los anota el observador en `registro-del-simulacro.md`.

## Roles

| Rol | Quién | Hace | No hace |
|---|---|---|---|
| Entrega | Responsable técnico | Entrega el plan, el paquete y, por otro canal, las contraseñas | Hablar durante el simulacro |
| Instala | Compañero o instructor | Sigue el plan en orden, en un servidor limpio | Completar con conocimiento propio |
| Observa | Instructor u otra persona | Cronometra y registra cada desviación | Ayudar |

[PENDIENTE: confirmar quién instala y quién observa, y la fecha del simulacro]

## Paquete que se entrega

| Elemento | Cómo se entrega |
|---|---|
| Plan de implantación v1.3 | [`plan-implantacion.md`](plan-implantacion.md) y el Plan SENA ([`Plan de Implantacion RehniMarket.pdf`](../plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.pdf)), en el commit `b662e41` de `main` |
| Carpeta del respaldo `<ID>` (`manifest.json`, `SHA256SUMS`, dump de PostgreSQL y tar de MinIO) | Memoria USB o enlace temporal, sin cifrar (los respaldos no se cifran, semana 6, §3); se borra al terminar el simulacro |
| Valores del `.env` que no salen de `.env.example` (contraseñas de PostgreSQL y MinIO, `SECRET_KEY`, correo) | **Otro canal** (gestor de contraseñas o en persona), nunca junto al paquete |
| Cuenta de comprador de prueba verificada (para `smoke-test.sh`) | Otro canal, junto con las contraseñas |

Antes del simulacro, quien entrega hace un respaldo nuevo (`bash scripts/respaldar.sh`) y anota su
`<ID>`, el contenido de `SHA256SUMS` y los conteos del `manifest.json`, para compararlos al final.

## Secuencia que sigue quien instala

Todo sale del plan; esta tabla solo dice qué sección usar. La guía de producción
[`deploy/README.md`](../../../deploy/README.md) resume los mismos pasos, pero el simulacro valida el plan
(`bc-implantacion/bootcamp/week-09-aceptacion_y_entrega_formal/1-teoria/02-simulacro-cruzado.md`):
quien instala sigue el plan y anota como desviación cualquier diferencia entre los dos.

| # | Qué | Sección del plan |
|---|---|---|
| 1 | Comprobar servidor limpio (sin contenedores ni volúmenes del proyecto) | `registro-del-simulacro.md`, «Comprobación de servidor limpio» |
| 2 | Instalación inicial, pasos 1 a 7 | Semana 4, §5.2 «Instalación inicial» |
| 3 | Configuración: `cp deploy/env.prod.example .env && chmod 600 .env` y reemplazar cada `CAMBIAR_*` con los valores entregados por otro canal | Semana 4, §5.2 paso 8 |
| 4 | Compilar, levantar y comprobar (pasos 9 a 12) | Semana 4, §5.2 «Instalación inicial» |
| 5 | Copiar la carpeta del respaldo y crear `/etc/rehnimarket/ops.env` | Semana 6, §3.3 paso 4 |
| 6 | `--dry-run`, `--verify-only` y restauración con `--confirm=<ID>` | Semana 6, §3.3 pasos 5, 7 y 8 |
| 7 | Comparar huellas y conteos con los entregados | Semana 6, §3.3 paso 9 |
| 8 | Prueba de humo | Semana 4, §5.2 paso 14 |
| 9 | Lista posterior al despliegue | Semana 5, §6.5 |

Tiempo máximo: 90 min, sugerido por el referente; lo confirma el instructor al asignar el simulacro. Desde «levantar la base» hasta
«huellas idénticas» se cronometra aparte para compararlo con el RTO de 4 h.

## Después

1. Quien entrega corrige el plan con cada desviación y publica la versión 1.4 (registro de
   cambios en §10.1).
2. Si el intento se invalidó, se repite sobre la versión corregida.
3. Se actualizan §10.3 del plan y el acta (`acta-de-entrega.md` §5).
