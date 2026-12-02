# Plan de implantación de RehniMarket

Aprendiz: Yeinher Jose Algarin Cardozo · ADSO, ficha 3171618 · equipo de 1 persona.
Referente: bootcamp `bc-implantacion` (semanas 1 a 9; la 10 es opcional y no se entrega) y la
plantilla institucional «PLAN DE IMPLANTACIÓN» del SENA. Versión del plan: 1.3 (02/12/2026).

## Objetivo

Reunir los entregables de implantación, uno por semana, en su versión editable (`.md`) y en la de
entrega (`.pdf`), con las evidencias que los respaldan y el Plan de Implantación en la plantilla del
SENA, de modo que otra persona pueda instalar, operar y recibir el sistema solo con estos documentos.

## Alcance

RehniMarket Web: frontend, backend, base de datos, almacenamiento de imágenes e infraestructura de
despliegue en Azure. La aplicación móvil está en el repositorio, pero queda fuera de la implantación y
de la entrega académica.

## Infraestructura implementada

Estado comprobado el 02/12/2026 ([`estado-servidor-2026-12-02.txt`](evidencias/estado-servidor-2026-12-02.txt)).

| Componente | Implementación |
|---|---|
| Servidor | VM Ubuntu Server 24.04.5 LTS en Microsoft Azure (Azure for Students), `Standard_B2ls_v2` (2 vCPU, 4 GiB), Chile Central |
| Servicios | Un solo `docker-compose.yml`: `frontend` (Caddy con la web), `backend` (FastAPI), `pgbouncer`, `postgres` (PostgreSQL 17) y `minio`; los cinco `healthy` |
| Dominio y HTTPS | <https://rehnimarket.duckdns.org> y <https://apirehnimarket.duckdns.org> (DuckDNS), certificados de Let's Encrypt vigentes hasta el 25/02/2027 |
| Versión en producción | Commit `b662e41` de `main` (`v1.0.1-62-gb662e413`), instalada desde cero el 27/11/2026 |
| Administración | Una sola cuenta (`rehnimarket`) por SSH solo con llave; sin acceso de root ni contraseña |
| Red | NSG de Azure: 80 y 443 abiertos, 22 solo desde la IP del administrador; PostgreSQL, PgBouncer, MinIO y la API sin exposición directa |
| Respaldo y restauración | Manuales, con `scripts/respaldar.sh` y `scripts/restore_rehnimarket.sh`; respaldos por ID verificados en la VM |
| Despliegue | Manual en la VM (respaldo, cambio de commit, compilación, salud y prueba de humo) |
| Integración continua | GitHub Actions (`ci.yml`) y SonarCloud (`sonarqube.yml`) en cada push y pull request |
| Mantenimiento | Parches automáticos del sistema (`unattended-upgrades`) y Dependabot |

## Entregables por semana

| Semana | Tema | Markdown | PDF |
|---|---|---|---|
| 01 | Plataforma tecnológica y hardware | [`entregable-s01-ficha-tecnica.md`](semana-01-plataforma-tecnologica-y-hardware/entregable-s01-ficha-tecnica.md) | [PDF](semana-01-plataforma-tecnologica-y-hardware/entregable-s01-ficha-tecnica.pdf) |
| 02 | Plan de instalación, migración y respaldo | [`entregable-s02-planes.md`](semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md) | [PDF](semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.pdf) |
| 03 | Hosting, dominio y transferencia | [`entregable-s03-hosting-y-dominio.md`](semana-03-hosting-dominio-y-transferencia/entregable-s03-hosting-y-dominio.md) | [PDF](semana-03-hosting-dominio-y-transferencia/entregable-s03-hosting-y-dominio.pdf) |
| 04 | Despliegue local y en la nube | [`entregable-s04-procedimiento-despliegue.md`](semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md) | [PDF](semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.pdf) |
| 05 | Configuración y pruebas en servidor | [`entregable-s05-configuracion-y-verificacion.md`](semana-05-configuracion-y-pruebas-en-servidor/entregable-s05-configuracion-y-verificacion.md) | [PDF](semana-05-configuracion-y-pruebas-en-servidor/entregable-s05-configuracion-y-verificacion.pdf) |
| 06 | Seguridad, usuarios y permisos | [`entregable-s06-seguridad-y-respaldo.md`](semana-06-seguridad-usuarios-y-permisos/entregable-s06-seguridad-y-respaldo.md) | [PDF](semana-06-seguridad-usuarios-y-permisos/entregable-s06-seguridad-y-respaldo.pdf) |
| 07 | CI/CD de despliegue y monitoreo | [`entregable-s07-pipeline-y-monitoreo.md`](semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.md) | [PDF](semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.pdf) |
| 08 | Mantenimiento, soporte y capacitación | [`entregable-s08-mantenimiento-soporte-y-capacitacion.md`](semana-08-mantenimiento-soporte-y-capacitacion/entregable-s08-mantenimiento-soporte-y-capacitacion.md) | [PDF](semana-08-mantenimiento-soporte-y-capacitacion/entregable-s08-mantenimiento-soporte-y-capacitacion.pdf) |
| 09 | Aceptación y entrega formal | Ver la tabla siguiente | |

Semana 09:

| Documento | Tipo | Markdown | PDF |
|---|---|---|---|
| Plan de implantación consolidado (v1.3, sección 10) | Consolidado | [`plan-implantacion.md`](semana-09-aceptacion-y-entrega-formal/plan-implantacion.md) | [PDF](semana-09-aceptacion-y-entrega-formal/plan-implantacion.pdf) |
| Pruebas de aceptación | Preparado para la sesión | [`pruebas-de-aceptacion.md`](semana-09-aceptacion-y-entrega-formal/pruebas-de-aceptacion.md) | [PDF](semana-09-aceptacion-y-entrega-formal/pruebas-de-aceptacion.pdf) |
| Guion del simulacro | Preparado para la sesión | [`guion-del-simulacro.md`](semana-09-aceptacion-y-entrega-formal/guion-del-simulacro.md) | [PDF](semana-09-aceptacion-y-entrega-formal/guion-del-simulacro.pdf) |
| Registro del simulacro | Registro (lo completa el observador) | [`registro-del-simulacro.md`](semana-09-aceptacion-y-entrega-formal/registro-del-simulacro.md) | [PDF](semana-09-aceptacion-y-entrega-formal/registro-del-simulacro.pdf) |
| Acta de entrega | Registro (se completa y firma en la entrega) | [`acta-de-entrega.md`](semana-09-aceptacion-y-entrega-formal/acta-de-entrega.md) | [PDF](semana-09-aceptacion-y-entrega-formal/acta-de-entrega.pdf) |
| Sesión de capacitación | Registro (se completa en la sesión) | [`sesion-capacitacion.md`](semana-09-aceptacion-y-entrega-formal/sesion-capacitacion.md) | [PDF](semana-09-aceptacion-y-entrega-formal/sesion-capacitacion.pdf) |
| Socialización | Guion de 10 minutos | [`socializacion.md`](semana-09-aceptacion-y-entrega-formal/socializacion.md) | [PDF](semana-09-aceptacion-y-entrega-formal/socializacion.pdf) |

## Plan de Implantación oficial del SENA

Plantilla institucional (6 secciones):
[Word](plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.docx) ·
[PDF](plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.pdf).

## Evidencias

En esta carpeta:

- Estado del servidor y comprobación externa (02/12/2026, solo lectura):
  [`evidencias/estado-servidor-2026-12-02.txt`](evidencias/estado-servidor-2026-12-02.txt).
- Parches automáticos del sistema activos (02/12/2026):
  [`evidencias/unattended-upgrades-2026-12-02.txt`](evidencias/unattended-upgrades-2026-12-02.txt).
- Verificación pública (01/12/2026):
  [`evidencias/verificaciones-externas-2026-12-01.txt`](evidencias/verificaciones-externas-2026-12-01.txt).
- Escáner de secretos sobre todo el historial (01/12/2026, 0 secretos reales):
  [`evidencias/gitleaks-historial-2026-12-01.md`](evidencias/gitleaks-historial-2026-12-01.md).

En [`docs/evidencias/`](../evidencias/), compartidas con el resto del proyecto: la instalación desde
cero del 27/11/2026 ([`implantacion-2026-11-27/`](../evidencias/implantacion-2026-11-27/): prueba de
humo 7 de 7, respaldos, restauraciones y estado por SSH) y las de las semanas 1 a 7 (requisitos de la
VM, rollback cronometrado, migración ejecutada, seguridad de la VM, puertos y reglas de GitHub).

## Estado verificable

| Semana | Estado | Lo que falta |
|---|---|---|
| 01 | Completo con una excepción (disco libre de 18 GB frente a 30 GB recomendados) | Validación del instructor; concurrencia y crecimiento de datos del cliente simulado |
| 02 | Completo | Aceptación del RPO/RTO y contacto del cliente simulado |
| 03 | Completo | — |
| 04 | Completo | Validación del instructor de Azure IaaS; horas de administración y crédito de Azure |
| 05 | Completo | — |
| 06 | Completo, con riesgos aceptados (respaldos solo en la VM, rol de BD superusuario) | Captura del NSG; restauración por un tercero (simulacro) |
| 07 | Completo: CI y despliegue manual documentados | — |
| 08 | Plan completo | Capacitación, pruebas de la guía y de los runbooks por otra persona; ventana de mantenimiento y correo de soporte |
| 09 | Documentos preparados | Sesión de aceptación, simulacro, entrega con firmas y socialización |

Quedan 34 `[PENDIENTE]` en los Markdown y 9 en el Plan SENA. Todos dependen de un tercero o de un dato
del responsable; varios se repiten entre documentos porque el plan consolidado reúne los de las demás
semanas.
