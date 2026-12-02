# Plan de Implantación — RehniMarket

> Las semanas 1 a 8 están en un entregable por semana dentro de
> [`docs/implantacion/`](../README.md); aquí quedan el índice y las secciones 9 y 10.
> Solo datos sintéticos: ninguna IP, usuario ni contraseña real.

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del plan | 1.3 |
| Versión del software | En producción: commit `b662e41` de `main` (`v1.0.1-62-gb662e413`, Alembic `b6d8f0a2c4e6`), estado del 27/11/2026. Última etiqueta: 1.0.1 ([`CHANGELOG.md`](../../../CHANGELOG.md); releases [v1.0.0](https://github.com/RehnieyAl/Rehni-Market/releases/tag/v1.0.0) y [v1.0.1](https://github.com/RehnieyAl/Rehni-Market/releases/tag/v1.0.1)) |
| Fecha | 2026-12-02 |
| Alcance funcional | SRS: 31 RF y 28 RNF ([`docs/requisitos/requisitos.md`](../../requisitos/requisitos.md)); avance y deuda: [`docs/backlog-final.md`](../../backlog-final.md) |
| Servidor de producción | VM Ubuntu Server 24.04.5 LTS en Microsoft Azure (Azure for Students), `Standard_B2ls_v2` (Chile Central); proyecto en `/home/rehnimarket/opt/Rehni-Market` (cuenta `rehnimarket`, ver `docs/instalacion/instalacion-servidor.md`). Web <https://rehnimarket.duckdns.org> y API <https://apirehnimarket.duckdns.org>. Instalación desde cero del 27/11/2026: [`Plan de Implantacion RehniMarket.pdf`](../plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.pdf) |

## Índice de entregables (semanas 1 a 8)

| Semana | Sección del plan | Entregable |
|---|---|---|
| 1 | 1. Ficha técnica y requisitos mínimos | [`entregable-s01-ficha-tecnica.md`](../semana-01-plataforma-tecnologica-y-hardware/entregable-s01-ficha-tecnica.md) |
| 2 | 2. Migración, 3. Respaldo (v0) y 5. Instalación (v0) | [`entregable-s02-planes.md`](../semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md) |
| 3 | 4. Hosting y dominio | [`entregable-s03-hosting-y-dominio.md`](../semana-03-hosting-dominio-y-transferencia/entregable-s03-hosting-y-dominio.md) |
| 4 | 5. Instalación y despliegue (v1) | [`entregable-s04-procedimiento-despliegue.md`](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md) |
| 5 | 6. Configuración y verificación, y 2.8 Migración ejecutada | [`entregable-s05-configuracion-y-verificacion.md`](../semana-05-configuracion-y-pruebas-en-servidor/entregable-s05-configuracion-y-verificacion.md) |
| 6 | 7. Seguridad, usuarios y permisos, y 3. Respaldo (final) | [`entregable-s06-seguridad-y-respaldo.md`](../semana-06-seguridad-usuarios-y-permisos/entregable-s06-seguridad-y-respaldo.md) |
| 7 | 8. Pipeline de despliegue y monitoreo | [`entregable-s07-pipeline-y-monitoreo.md`](../semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.md) |
| 8 | 9. Mantenimiento, soporte y capacitación (también abajo) | [`entregable-s08-mantenimiento-soporte-y-capacitacion.md`](../semana-08-mantenimiento-soporte-y-capacitacion/entregable-s08-mantenimiento-soporte-y-capacitacion.md) |

---

## 9. Mantenimiento, soporte y capacitación — Semana 8 (CE-5)

### 9.1 Plan de mantenimiento

#### Calendario

| Tarea | Tipo | Frecuencia | Automática / manual | Responsable (rol) | ¿Requiere ventana? |
|---|---|---|---|---|:---:|
| Parches de seguridad del SO | Preventivo | Diaria | Automática (`unattended-upgrades`), activa en la VM: verificado el 02/12/2026, últimos parches instalados ese día ([evidencia](../evidencias/unattended-upgrades-2026-12-02.txt)) | Administrador de la VM | No |
| Reinicio por parches del kernel | Preventivo | Mensual | Manual | Administrador de la VM | Sí |
| Respaldo (`bash scripts/respaldar.sh`) | Preventivo | Diaria y antes de cada actualización o restauración | Manual (semana 6, §3) | Administrador de la VM | No (el backend se detiene unos segundos) |
| Restauración de prueba (`--verify-only`) | Preventivo | Mensual y tras cada migración | Manual | Responsable técnico | No |
| Revisión del espacio en disco (respaldos y logs de Docker, `df -h /`) | Preventivo | Mensual | Manual | Administrador de la VM | No |
| Comprobación externa de salud, web, certificado y puertos | Preventivo | Semanal y después de cada despliegue | Manual (semana 7, §8.5) | Responsable técnico | No |
| Auditoría de dependencias (`pnpm audit`, `pip-audit`) | Preventivo | Mensual | Manual | Responsable técnico | No |
| Revisión de SonarCloud e incidencias abiertas | Correctivo | Semanal | Manual | Responsable técnico | No |
| Renovación de certificados TLS | Preventivo | Automática (Caddy) | Automática | — | No |

Ventana de mantenimiento propuesta: domingos de 02:00 a 04:00 (hora de Colombia), aviso a los
usuarios con 48 h de anticipación mediante un anuncio del Home. [PENDIENTE: acordar con el cliente]

#### Fin de soporte

Fuente: API de <https://endoflife.date>, consultada el 2026-11-16.

| Componente | Versión | Fin de soporte | Acción planeada |
|---|---|---|---|
| Ubuntu Server | 24.04 LTS | 2029-05-31 (soporte estándar) | Migrar a 26.04 LTS antes de esa fecha |
| PostgreSQL | 17 | 2029-11-08 | Actualizar a una versión mayor con `pg_dump`/`pg_restore` (sección 2) |
| Python | 3.13 | 2029-10-31 (solo seguridad desde 2026-10-01) | Evaluar 3.14 en 2027 |
| Node.js (solo build) | 22 | 2027-04-30 | Pasar a Node 24 LTS antes de abril de 2027 |

#### Política de actualizaciones

| Tipo | Plazo | Cómo se decide |
|---|---|---|
| Parche de seguridad de una dependencia en la imagen desplegada | 7 días | CI en verde → PR → versión PATCH |
| Parche de seguridad solo de build/desarrollo | 30 días | Igual, agrupado |
| Versión menor/mayor de framework | Por trimestre | Rama propia, CI y prueba de humo |

`.github/dependabot.yml` (v1.0.1, #45; restaurado el 2026-11-25): semanal para uv, npm (frontend y móvil), github-actions, docker y docker-compose, menores y parches agrupados, mayores en PR aparte y sin auto-merge; el job `auditoria` del CI falla con vulnerabilidades conocidas (excepciones con fecha en `.github/auditoria-excepciones.txt`). Informe completo: [`docs/calidad/auditoria-dependencias-2026-11-16.md`](../../calidad/auditoria-dependencias-2026-11-16.md).

Resultado de la auditoría (2026-11-16):

| Herramienta | Hallazgo | Severidad | ¿En la imagen desplegada? | Decisión |
|---|---|---|:---:|---|
| `pnpm audit --prod` | 17 avisos: `vite`, `postcss`, `source-map-js`, `brace-expansion`, `nanoid`, `follow-redirects` | 11 altos, 5 moderados, 1 bajo | No: ninguno llega al bundle (comprobado en `dist/assets`; solo compilación) | **Corregido en v1.0.1**: 0 en `--prod` |
| `pip-audit` (dependencias de producción del backend) | 11 avisos: `certifi`, `dnspython`, `ecdsa`, `pyasn1`, `python-jose` | 2 críticas, 9 altas | Sí (imagen del backend) | **Corregido en v1.0.1**: python-jose reemplazado por PyJWT, `certifi`, `dnspython` y `pyasn1` corregidos; 0 avisos |

### 9.2 Soporte

Equipo de una persona: N1 a N3 los atiende el responsable técnico.

| Nivel | Quién (rol) | Resuelve | Horario |
|---|---|---|---|
| N0 | Ayudas en línea (Manual de usuario y preguntas frecuentes) | Dudas de uso | Siempre |
| N1 | Responsable técnico | Cuentas, contraseñas, datos mal ingresados | Lunes a viernes, 08:00–17:00 |
| N2 | Responsable técnico | Fallos de servicio, respaldos, despliegues | Igual |
| N3 | Responsable técnico | Defectos de código y migraciones | Igual |

Canal de reporte: formulario «Reporte de falla» de GitHub ([`.github/ISSUE_TEMPLATE/reporte-de-falla.yml`](../../../.github/ISSUE_TEMPLATE/reporte-de-falla.yml)), con versión, rol, pasos e impacto P1-P4. Para usuarios sin cuenta de GitHub: [PENDIENTE: correo de soporte; en `docs/Manuales/scripts/datos_comunes.py` figura como `[VERIFICAR]`].

| Prioridad | Primera respuesta | Solución o alternativa |
|---|---|---|
| P1 (servicio caído o dinero mal cobrado) | 4 h hábiles | 1 día hábil |
| P2 (función principal degradada) | 1 día hábil | 3 días hábiles |
| P3 (función secundaria) | 2 días hábiles | 10 días hábiles |
| P4 (consulta o cosmético) | 3 días hábiles | Próxima versión |

Estos tiempos son una propuesta para el acta (sección 10.4).

#### Runbooks

| Runbook | Alerta o síntoma | Probado por (rol, otro equipo) | Correcciones tras la prueba |
|---|---|---|---|
| `docs/runbooks/salud-en-rojo.md` | Contenedor `unhealthy` o `/health/database` ≠ 200 | [PENDIENTE: prueba por otra persona en la sesión del simulacro] | |
| `docs/runbooks/restaurar-respaldo.md` | Pérdida o corrupción de datos | Responsable técnico: tres restauraciones reales el 27/11/2026 (semana 6, §3.4). Otra persona: en el simulacro (semana 6, §3.4) | |

### 9.3 Capacitación

| Público | Objetivos observables | Sesión (duración, modalidad) | Materiales | Cómo se evalúa |
|---|---|---|---|---|
| Compradores | Registrarse, verificar el correo y comprar un producto con RehniCoin sin ayuda en menos de 5 min | 30 min, virtual | Manual de usuario (cap. comprador), cuenta de prueba con saldo | Tarea de verificación + encuesta |
| Empresas | Publicar un producto con dos variantes y despachar un pedido con guía en menos de 10 min | 45 min, virtual | Manual de usuario (cap. empresa) | Tarea de verificación |
| Administración (N1) | Verificar una empresa, recargar RehniCoin y generar una liquidación | 45 min, presencial | Manual de usuario (cap. admin) | Tarea de verificación |
| Operación (N2) | Ejecutar la prueba de humo, un respaldo y `--verify-only` | 60 min, presencial | Este plan (secciones 3, 5 y 6), runbooks | Ejecución observada |

Cronograma:

| Fecha | Público | Responsable (rol) | Participantes esperados |
|---|---|---|---|
| [PENDIENTE: fecha de la sesión simulada] | Sesión simulada (compradores + empresas) | Responsable técnico | Compañeros o instructor como compradores y empresas |

Registro de la sesión simulada: `sesion-capacitacion.md`.

### 9.4 Ayudas en línea

| Ayuda | Enlace | Versión del software | Probada por (rol) |
|---|---|---|---|
| Guía rápida (Manual de usuario) | `docs/Manuales/Manual de usuario.docx` | 1.0.0 | [PENDIENTE: prueba por otra persona] |
| Preguntas frecuentes | Capítulo de preguntas frecuentes del Manual de usuario | 1.0.0 | [PENDIENTE: prueba por otra persona] |
| Documentación de la API | [`docs/api/README.md`](../../api/README.md) y `docs/api/openapi.json`; en producción `/docs` responde 404 a propósito (`DOCS_ENABLED=false`, comprobado el 01/12/2026) | 1.0.0 | — |

Dónde se enlazan: `README.md` (sección de documentación). La aplicación no enlaza los manuales; agregar ese enlace queda como mejora opcional.

## 10. Aceptación y entrega — Semana 9 (CE-1 a CE-5)

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona (responsable técnico) |
| Versión del plan | 1.3 |
| Versión del software | Commit `b662e41` de `main` en producción (`v1.0.1-62-gb662e413`); se identifica por el commit, sin etiqueta propia |
| Fecha | 2026-12-02 |

### 10.1 Consolidación

Revisión del 02/12/2026 contra las evidencias de `docs/evidencias/` y `docs/implantacion/evidencias/`, incluida la consulta de solo lectura del servidor de ese día ([`estado-servidor-2026-12-02.txt`](../evidencias/estado-servidor-2026-12-02.txt)).

| Sección | Completa según la lista (teoría 04) | Observaciones |
|---|:---:|---|
| 1. Ficha técnica | Sí, con una excepción | `verificar-requisitos.sh` en la VM (18/11): todo cumple salvo el disco libre (20 de 30 GB), con la ampliación a P6 propuesta. Falta el crecimiento de datos, que da el cliente |
| 2. Migración | Sí | Ensayo sobre copia (2.9) y ejecución en la VM el 18/11 con huellas iguales y reversión (S05 §2.8) |
| 3. Respaldo | Sí, con riesgos aceptados | Respaldo y restauración manuales por decisión del 27/11: siete respaldos verificados y tres restauraciones reales el 27/11 (12 a 16 s). Riesgos aceptados: sin copia fuera de la VM ni cifrado, y el RPO de 24 h depende de ejecutar el respaldo a diario (el último es del 27/11). Falta la restauración por otra persona (simulacro) |
| 4. Hosting y dominio | Sí | Azure IaaS (Chile Central) y DuckDNS; Let's Encrypt vigente hasta el 25/02/2027 (comprobado el 02/12). Transferencias con `scp` y la llave del administrador |
| 5. Instalación | Sí | Instalación desde cero el 27/11, rollback cronometrado el 18/11 (26 s y 18 s) y prueba de humo 7 de 7 |
| 6. Configuración | Sí | Inventario, salud y prueba de humo en producción. Mejoras opcionales: mensaje propio si faltan variables y límite de logs en el compose |
| 7. Seguridad | Sí, con riesgos conocidos | Una sola cuenta de administración, SSH solo con llave y sin root, base y MinIO sin exposición (02/12), 0 secretos en el historial (01/12). Riesgos conocidos: el rol de BD de la app es superusuario (#44) y UFW está inactivo (el filtro es el NSG). Falta la captura del NSG |
| 8. Pipeline y monitoreo | Parcial | CI y SonarCloud en verde en `main` (01/12); despliegue manual (decisión del 27/11) y `deploy_rehnimarket.sh` probado en entorno aislado (26/11); monitoreo con healthchecks y comprobación externa manual. Los rulesets de GitHub están deshabilitados al 02/12 y no hay monitor externo con alertas |
| 9. Mantenimiento, soporte, capacitación | Parcial | Calendario, fin de soporte, Dependabot, parches automáticos activos (02/12) y niveles de soporte. Faltan el correo de soporte, la capacitación y los runbooks probados por otra persona |

Registro de cambios del plan:

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 2026-11-16 | Consolidación de las secciones 1-5 (archivos de `docs/plan de implantacion - Rehnimarket/`) y nuevas secciones 6-10 |
| 1.1 | 2026-11-18 | Evidencias de la VM de Azure en las semanas 1 a 7 |
| 1.2 | 2026-12-01 | Entregables organizados por semana (desde el 02/12/2026 en `docs/implantacion/`); evidencias de la instalación del 27/11 y de la verificación del 01/12; consolidación actualizada |
| 1.3 | 2026-12-02 | Estado definitivo: una sola cuenta de administración, respaldo, restauración y despliegue manuales; verificación del servidor del 02/12; pendientes artificiales retirados |
| 1.4 | [PENDIENTE: fecha del simulacro] | Correcciones del simulacro |

### 10.2 Pruebas de aceptación

| Campo | Valor |
|---|---|
| Estado | Preparado: 10 requisitos, 9 casos y criterios de salida propuestos. Se ejecuta con un cliente simulado [PENDIENTE: sesión de aceptación con un tercero] |
| Casos ejecutados / total | — / 9 |
| Criterios de salida acordados | Ver `pruebas-de-aceptacion.md` §3 (se firman antes de ejecutar) |
| Defectos (bloqueantes / mayores / menores / cosméticos) | — |
| Decisión | — |

Detalle de casos y resultados: [`pruebas-de-aceptacion.md`](pruebas-de-aceptacion.md).

### 10.3 Simulacro cruzado

| Campo | Valor |
|---|---|
| Estado | Preparado: guion, paquete y registro listos. Lo ejecuta otra persona [PENDIENTE: simulacro con un tercero] |
| Equipo que instaló | — |
| Duración / tiempo máximo | — / 90 min (sugerido por el referente) |
| Huellas | — |
| Prueba de humo | — |
| Resultado | — |
| Desviaciones y corrección aplicada | — (van en la versión 1.4 del plan) |

Registro firmado por el observador: [`registro-del-simulacro.md`](registro-del-simulacro.md).
Paquete para quien instala: [`guion-del-simulacro.md`](guion-del-simulacro.md).

### 10.4 Acta de entrega

Enlace: [`acta-de-entrega.md`](acta-de-entrega.md) (sin firmas reales ni secretos).

### 10.5 Socialización y lecciones aprendidas

Guion de 10 minutos: [`socializacion.md`](socializacion.md).

| Qué funcionó | Qué no funcionó | Qué haríamos distinto |
|---|---|---|
| Compose único: lo que se prueba en local es lo que corre en el servidor | Se quitó el CI de pruebas (2026-11-05) y estuvo 11 días sin correr | Proteger `main` con checks obligatorios desde el primer día |
| Restauración medida con huellas y conteos (3.5) | El despliegue fuera de local quedó para el final | Desplegar en la semana 4, aunque sea en una VM gratuita |
| Hallazgos de pruebas registrados con su test (`REGISTRO.md`) | Un solo rol de BD para app y migraciones | Separar roles al crear la base |

Las lecciones del simulacro y la retroalimentación de la socialización se agregan después de esas sesiones [PENDIENTE: socialización ante el instructor].
