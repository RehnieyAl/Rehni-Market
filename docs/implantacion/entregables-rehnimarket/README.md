# BC Implantación · entregables de RehniMarket

Aprendiz: Yeinher Jose Algarin Cardozo · ADSO, ficha 3171618 · equipo de 1 persona.
Referente: bootcamp `bc-implantacion` (semanas 1 a 9; la 10 es opcional y no se entrega) y la
plantilla institucional «PLAN DE IMPLANTACIÓN» del SENA. Corte: 01/12/2026.

Sistema implantado: RehniMarket en Microsoft Azure (VM Ubuntu 24.04.5 LTS, Docker Compose con
PostgreSQL 17, PgBouncer, MinIO, FastAPI y React servido por Caddy), web
<https://rehnimarket.duckdns.org> y API <https://apirehnimarket.duckdns.org>. Instalación desde cero
el 27/11/2026; en producción, commit `b662e41` de `main`.

## Entregables por actividad

| Semana | Actividad (proyecto del bootcamp) | Entregable | Archivo | `[PENDIENTE]` |
|---|---|---|---|---:|
| 1 | Ficha técnica y matriz de requisitos | Sección 1 del plan | [`entregable-s01-ficha-tecnica.md`](semana-01-plataforma-tecnologica-y-hardware/entregable-s01-ficha-tecnica.md) | 3 |
| 2 | Planes de migración, respaldo e instalación (v0) | Secciones 2, 3 y 5 del plan | [`entregable-s02-planes.md`](semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md) | 3 |
| 3 | Estrategia de hosting y dominio | Sección 4 del plan | [`entregable-s03-hosting-y-dominio.md`](semana-03-hosting-dominio-y-transferencia/entregable-s03-hosting-y-dominio.md) | 2 |
| 4 | Procedimiento de despliegue (instalación v1) | Sección 5 del plan | [`entregable-s04-procedimiento-despliegue.md`](semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md) | 5 |
| 5 | Configuración, verificación y migración ejecutada | Sección 6 y §2.8 del plan | [`entregable-s05-configuracion-y-verificacion.md`](semana-05-configuracion-y-pruebas-en-servidor/entregable-s05-configuracion-y-verificacion.md) | 3 |
| 6 | Seguridad, usuarios y respaldo final | Sección 7 y §3 final del plan | [`entregable-s06-seguridad-y-respaldo.md`](semana-06-seguridad-usuarios-y-permisos/entregable-s06-seguridad-y-respaldo.md) | 18 |
| 7 | Pipeline de despliegue y monitoreo | Sección 8 del plan | [`entregable-s07-pipeline-y-monitoreo.md`](semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.md) | 14 |
| 8 | Mantenimiento, soporte y capacitación | Sección 9 del plan | [`entregable-s08-mantenimiento-soporte-y-capacitacion.md`](semana-08-mantenimiento-soporte-y-capacitacion/entregable-s08-mantenimiento-soporte-y-capacitacion.md) | 9 |
| 9 | 1. Consolidar el plan | Plan consolidado y versionado (v1.2), con §10 | [`plan-implantacion.md`](semana-09-aceptacion-y-entrega-formal/plan-implantacion.md) | 22 |
| 9 | 2. Pruebas de aceptación | Casos, criterios de salida y decisión | [`pruebas-de-aceptacion.md`](semana-09-aceptacion-y-entrega-formal/pruebas-de-aceptacion.md) | 21 |
| 9 | 3. Simulacro cruzado (gate) | Paquete para quien instala | [`guion-del-simulacro.md`](semana-09-aceptacion-y-entrega-formal/guion-del-simulacro.md) | 5 |
| 9 | 3. Simulacro cruzado (gate) | Registro del observador | [`registro-del-simulacro.md`](semana-09-aceptacion-y-entrega-formal/registro-del-simulacro.md) | 12 |
| 9 | 4. Acta de entrega | Acta sin secretos | [`acta-de-entrega.md`](semana-09-aceptacion-y-entrega-formal/acta-de-entrega.md) | 36 |
| 9 | 5. Socialización | Guion de 10 min y lecciones | [`socializacion.md`](semana-09-aceptacion-y-entrega-formal/socializacion.md) | 2 |
| 8-9 | Capacitación simulada (plan §9.3) | Registro de la sesión | [`sesion-capacitacion.md`](semana-09-aceptacion-y-entrega-formal/sesion-capacitacion.md) | 10 |
| SENA | Plan de Implantación en la plantilla institucional (6 secciones) | Documento formal | [`Plan de Implantacion RehniMarket.docx`](plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.docx) y [`.pdf`](plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.pdf) | 12 |

Cada `.md` tiene al lado su `.pdf` para entregar por separado.

## Origen de cada archivo

| Archivo definitivo | Origen en el repositorio | Ajustes |
|---|---|---|
| `semana-01` a `semana-07` | `docs/implantacion/entregable-s0N-*.md` | Enlaces relativos reescritos. S04 y S05: prueba de humo del 27/11 (7 de 7) y verificación pública del 01/12. S05: caso F-07 con evidencia. S06: escáner de secretos del 01/12 y puertos comprobados desde fuera |
| `semana-08/...` | `docs/plan-implantacion.md` §9 | Extraído como archivo propio; canal de reporte con `.github/ISSUE_TEMPLATE/reporte-de-falla.yml` (nuevo) |
| `semana-09/plan-implantacion.md` | `docs/plan-implantacion.md` | Versión 1.2, versión real del software, ruta y URLs del servidor, consolidación §10.1 revisada contra las evidencias, registro de cambios |
| `semana-09/` (aceptación) | `docs/aceptacion/*.md` | URLs de producción, versión entregada (`b662e41`), estado de los defectos #35 a #37 al 01/12 y hallazgo del cron de respaldo |
| `plan-de-implantacion-sena/` | `docs/PLAN DE IMPLANTACIÓN.docx` y `.pdf` (27/11/2026, versión 1.1) | Ninguno: copia idéntica |

Los originales quedan sin cambios en su ubicación.

## Evidencias

- Instalación del 27/11/2026: [`docs/evidencias/implantacion-2026-11-27/`](../../evidencias/implantacion-2026-11-27/)
  (prueba de humo, verificaciones externas y estado del servidor por SSH).
- Verificación pública del 01/12/2026, sin cambios en el servidor:
  [`evidencias/verificaciones-externas-2026-12-01.txt`](evidencias/verificaciones-externas-2026-12-01.txt).
- Escáner de secretos sobre todo el historial (01/12/2026, 0 secretos reales):
  [`evidencias/gitleaks-historial-2026-12-01.md`](evidencias/gitleaks-historial-2026-12-01.md).
- Parches automáticos del SO activos en la VM (02/12/2026, consulta de solo lectura por SSH):
  [`evidencias/unattended-upgrades-2026-12-02.txt`](evidencias/unattended-upgrades-2026-12-02.txt).
- Semanas 1 a 7 (16 a 26/11/2026): [`docs/evidencias/`](../../evidencias/).

## Lo que sigue pendiente y por qué

Los `[PENDIENTE]` que quedan no se pueden cerrar con documentos: piden a otra persona o una acción
nueva en el servidor.

1. **Un tercero** (compañero o instructor): simulacro cruzado, cliente simulado de las pruebas de
   aceptación, sesión de capacitación, prueba de los runbooks y de la guía rápida, aceptación del
   RPO/RTO y de la ventana de mantenimiento, firmas del acta y del Plan SENA.
2. **Cambios en el servidor** que este corte no hace: corregir la ruta del cron de respaldo, cifrado
   `age` y copias 2 y 3, monitor externo con alerta real, UFW como segunda capa.
3. **Cambios de código o de repositorio** fuera de esta entrega: rol de BD sin DDL (#44),
   `release.yml` con GHCR, endpoint de versión, etiqueta propia de la versión entregada.
4. **Datos que solo tiene el responsable**: horas de administración, crecimiento de datos esperado,
   correo de soporte, captura del NSG en el portal.
