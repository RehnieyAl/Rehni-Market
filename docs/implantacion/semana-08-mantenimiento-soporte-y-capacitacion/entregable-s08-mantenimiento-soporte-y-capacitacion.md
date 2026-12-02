# Entregable S08 — Mantenimiento, Soporte y Capacitación

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del software | Commit `b662e41` de `main` en producción (última etiqueta: 1.0.1) |
| Fecha | 2026-12-01 |

> Sección 9 del Plan de Implantación, extraída sin cambios de contenido del plan consolidado
> ([`plan-implantacion.md`](../semana-09-aceptacion-y-entrega-formal/plan-implantacion.md)).
> Complementos en el repositorio: [`.github/dependabot.yml`](../../../.github/dependabot.yml),
> [`.github/ISSUE_TEMPLATE/reporte-de-falla.yml`](../../../.github/ISSUE_TEMPLATE/reporte-de-falla.yml), [`docs/runbooks/`](../../runbooks/) y
> [`docs/mantenimiento/`](../../mantenimiento/).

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

Estos tiempos son una propuesta para el acta (sección 10.4 del plan).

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

Registro de la sesión simulada: [`sesion-capacitacion.md`](../semana-09-aceptacion-y-entrega-formal/sesion-capacitacion.md).

### 9.4 Ayudas en línea

| Ayuda | Enlace | Versión del software | Probada por (rol) |
|---|---|---|---|
| Guía rápida (Manual de usuario) | `docs/Manuales/Manual de usuario.docx` | 1.0.0 | [PENDIENTE: prueba por otra persona] |
| Preguntas frecuentes | Capítulo de preguntas frecuentes del Manual de usuario | 1.0.0 | [PENDIENTE: prueba por otra persona] |
| Documentación de la API | [`docs/api/README.md`](../../api/README.md) y `docs/api/openapi.json`; en producción `/docs` responde 404 a propósito (`DOCS_ENABLED=false`, comprobado el 01/12/2026) | 1.0.0 | — |

Dónde se enlazan: `README.md` (sección de documentación). La aplicación no enlaza los manuales; agregar ese enlace queda como mejora opcional.
