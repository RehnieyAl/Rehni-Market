# Registro del Simulacro Cruzado — RehniMarket

> Plantilla copiada de `bc-implantacion/bootcamp/week-09-aceptacion_y_entrega_formal/3-proyecto/starter/registro-del-simulacro.md`.
> Equipo de 1 persona: instala un tercero (compañero o instructor) y observa otra persona o el
> propio instructor (`.claude/referentes-sena.md`, regla 4). Guion para quien instala:
> `guion-del-simulacro.md`.

<!-- 📝 Instrucción: lo completa el OBSERVADOR durante el simulacro. No se ayuda al equipo que
instala: cada pregunta respondida se registra como desviación. Sin datos personales: equipos
por nombre de proyecto o número. -->

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo que entrega | Responsable técnico de RehniMarket |
| Equipo que instala | |
| Observador | |
| Versión del plan | 1.3 (`plan-implantacion.md`) |
| Versión del software | Commit `b662e41` de `main`, el mismo de producción (o la etiqueta propia que se cree antes del simulacro) |
| Servidor usado (VM del laboratorio / equipo propio) | |
| Tiempo máximo acordado | 90 min (sugerido por el referente; lo confirma el instructor) |
| Hora de inicio | |
| Hora de fin | |

[PENDIENTE: simulacro con un tercero; este registro lo completa el observador durante la sesión]

## Comprobación de servidor limpio

- [ ] Sin contenedores ni volúmenes previos del proyecto
- [ ] Carpeta de instalación nueva
- [ ] Contraseñas recibidas por un canal distinto al del paquete

## Criterios

| # | Criterio | Logrado | Evidencia (salida o captura) |
|---|---|:---:|---|
| 1 | Requisitos verificados con el script (`PORTS="80 443" bash scripts/verificar-requisitos.sh`, semana 4, §5.2 paso 7) | | |
| 2 | Instalación completa, servicios sanos (`docker compose ps`: 5 `healthy`) | | |
| 3 | Datos restaurados, huellas idénticas (`restore_rehnimarket.sh <ID> --dry-run` y conteos del manifiesto, semana 6, §3.3) | | |
| 4 | Prueba de humo en verde con la versión esperada (`scripts/smoke-test.sh`: `7 pasan, 0 fallan`) | | |
| 5 | Dentro del tiempo máximo | | |

## Desviaciones

| Hora | Sección y paso del plan | Tipo (faltante, ambiguo, erróneo, orden, supuesto, mejora) | Qué pasó | ¿Se preguntó? | ¿Invalida? |
|---|---|---|---|:---:|:---:|
| | | | | | |

## Resultado

| Campo | Valor |
|---|---|
| Duración total | |
| Tiempo de restauración (desde "levantar la base" hasta huellas idénticas) | |
| Comparación con el RTO del plan | — vs. RTO 4 h (semana 2, §3.2) |
| Resultado | Superado / No superado |
| Motivo (si no se superó) | |

Firma del observador (rol): ____________________
