# Acta de Entrega — RehniMarket

> Plantilla: `bc-implantacion/bootcamp/week-09-aceptacion_y_entrega_formal/3-proyecto/starter/acta-de-entrega.md`.
> Personas por rol. Sin contraseñas, llaves, tokens ni IPs: el acta dice qué acceso se transfiere y
> cómo. Las firmas reales van en la copia impresa o firmada fuera del repositorio.

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket — marketplace multiempresa con billetera RehniCoin |
| Cliente (organización) | [PENDIENTE: cliente simulado] |
| Equipo que entrega | Responsable técnico de RehniMarket (equipo de 1 persona) |
| Fecha | Se anota el día de la entrega |
| Lugar o medio | Se anota el día de la entrega |

[PENDIENTE: sesión de entrega con el cliente simulado y el instructor; las celdas vacías de esta acta se completan en esa sesión]

## 1. Alcance entregado

| Funcionalidad | Requisito | Caso de aceptación | Estado (resultado de `pruebas-de-aceptacion.md` §4) |
|---|---|---|---|
| Registro y verificación de comprador | RF-01, RF-03 | CA-01 | |
| Registro de empresa con NIT/DV | RF-02 | CA-02 | |
| Verificación de empresas e inicio de sesión | RF-04, RF-27 | CA-03 | |
| Publicación de productos con variantes y catálogo | RF-21, RF-07 | CA-04 | |
| Compra con RehniCoin e IVA | RF-12 | CA-05, CA-06 | |
| Cancelación con reembolso | RF-13 | CA-07 | |
| Devoluciones | RF-14, RF-23 | CA-08 | |
| Respaldo y restauración | Plan §3.2 | CA-09 | |

Resto de funcionalidades (RF-05 a RF-36): ver Manual técnico y `CHANGELOG.md` `[1.0.0]`. La app
móvil queda fuera del alcance.

Versión del software: commit `b662e41` de `main` (`v1.0.1-62-gb662e413`, Alembic `b6d8f0a2c4e6`), en producción desde el 27/11/2026 · Se identifica por el commit; última etiqueta Git: `v1.0.1` · Imágenes construidas en el servidor desde ese commit (`rehni-market-backend`, `rehni-market-frontend`)

## 2. Ambientes

| Ambiente | Dónde | URL |
|---|---|---|
| Producción | VM Ubuntu Server 24.04.5 LTS en Azure (`Standard_B2ls_v2`, Chile Central) | Web <https://rehnimarket.duckdns.org> · API <https://apirehnimarket.duckdns.org> |
| Pruebas | CI de GitHub Actions (`.github/workflows/ci.yml`) y `postgres-test` local | — |
| Código fuente | GitHub | <https://github.com/RehnieyAl/Rehni-Market> |
| Registro de imágenes | No se usa: las imágenes se construyen en el servidor (plan §5.1) | — |

## 3. Documentación entregada

| Documento | Versión | Ubicación |
|---|---|---|
| Plan de Implantación | 1.3 | `docs/implantacion/semana-09-aceptacion-y-entrega-formal/plan-implantacion.md` y Plan SENA en `docs/implantacion/plan-de-implantacion-sena/` |
| Manual de usuario (guía y preguntas frecuentes) | 3.0 | `docs/Manuales/Manual de usuario.docx` |
| Manual técnico y Diccionario de datos | 3.0 | `docs/Manuales/` |
| Runbooks | 1.0 | `docs/runbooks/` |
| Estrategia de pruebas | 2026-11-16 | `docs/estrategia-pruebas.md` |

## 4. Resultado de las pruebas de aceptación

Decisión: la de `pruebas-de-aceptacion.md` §5, al terminar la sesión de aceptación.

| Defecto abierto | Severidad | Fecha de corrección comprometida |
|---|---|---|
| H-07 periodo de liquidación solapado (#36, abierto al 02/12/2026) | Alta | |
| H-08 devolución incluida en la liquidación (#37, abierto al 02/12/2026) | Alta | |
| H-06 borrar dirección usada responde 500 (#35, abierto al 02/12/2026) | Media | |

Se agregan los defectos que salgan de la sesión de aceptación. Las fechas de corrección se comprometen
en la firma.

## 5. Resultado del simulacro cruzado

| Campo | Valor |
|---|---|
| Equipo que instaló | |
| Duración | |
| Huellas | |
| Desviaciones corregidas en la versión del plan | |

Se completa con `registro-del-simulacro.md`.

## 6. Transferencia de accesos

| Acceso | Cómo se transfiere | Fecha | ¿Rotado después? |
|---|---|---|:---:|
| Repositorio | Invitación como colaborador en GitHub o transferencia del repositorio | | — |
| Servidor (VM de Azure) | El cliente agrega su llave SSH a la cuenta `rehnimarket` y su cuenta de Azure con rol propietario; se retira la del equipo | | |
| Contraseñas (PostgreSQL, MinIO, `SECRET_KEY`, correo) | En persona o por gestor de contraseñas compartido, nunca por correo ni chat | | |
| Dominio y proveedores (Azure, registrador, cuenta de correo, SonarCloud) | Cambio de titular o de administrador en cada panel | | — |

## 7. Niveles de servicio acordados

Propuesta de `plan-implantacion.md` §9.2, ajustada a un equipo de 1 persona y una VM:

| Nivel de servicio | Compromiso | Cómo se mide |
|---|---|---|
| Disponibilidad mensual | 99 % (hasta ~7 h 18 min sin servicio al mes) | Comprobación externa manual (semana 7, §8.5) y reportes en GitHub; no hay monitor externo automático |
| Horario de soporte | Lunes a viernes, 08:00–17:00 (hora de Colombia) | — |
| Primera respuesta / solución P1 | 4 h hábiles / 1 día hábil | Fecha de la incidencia en GitHub |
| Primera respuesta / solución P2 | 1 día hábil / 3 días hábiles | Igual |
| Primera respuesta / solución P3 | 2 días hábiles / 10 días hábiles | Igual |
| Primera respuesta / solución P4 | 3 días hábiles / próxima versión | Igual |
| RPO / RTO | 24 h / 4 h | Manifiesto del respaldo manual diario y restauración de prueba mensual (`--verify-only`) |
| Ventana de mantenimiento | Domingos 02:00–04:00, aviso 48 h antes | Anuncio en el Home |

Cada nivel se acepta o ajusta en la firma.

## 8. Garantía

| Campo | Valor |
|---|---|
| Duración | Propuesta: 3 meses desde la firma |
| Cubre | Defectos de las funcionalidades del §1 en la versión entregada (commit `b662e41`) |
| No cubre | Cambios de alcance, la app móvil, fallos del proveedor de nube o del correo, datos modificados fuera de la aplicación |

## 9. Pendientes

| Pendiente | Responsable (rol) | Fecha |
|---|---|---|
| Corregir H-06, H-07, H-08 (#35–#37) | Responsable técnico | |
| Separar roles de BD (#44) y cerrar la incidencia de dependencias (#45) | Responsable técnico | |
| Retirar restos de la arquitectura anterior: línea obsoleta del crontab, `ssh-gate.sh` en `/usr/local/lib/rehnimarket`, carpeta `/opt/rehnimarket` sin dueño y secretos de los ambientes de GitHub; reactivar los rulesets | Responsable técnico | |

Las fechas se acuerdan en la firma. Mejoras opcionales que no condicionan la entrega: copia de respaldos
fuera de la VM, monitor externo con alertas, UFW y límite de logs en el compose.

## 10. Firmas

| Rol | Firma | Fecha |
|---|---|---|
| Entrega (equipo) | | |
| Recibe (cliente) | | |
| Testigo (instructor) | | |

Las firmas van en la copia impresa o firmada fuera del repositorio.
