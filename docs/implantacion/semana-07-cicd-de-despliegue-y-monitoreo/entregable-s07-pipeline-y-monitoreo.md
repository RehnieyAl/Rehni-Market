# Entregable S07 — Pipeline de Despliegue y Monitoreo

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del software | 1.0.1 (en producción, commit `b662e41` de `main`) |
| Fecha | 2026-11-18 (estado revisado el 2026-12-02) |

---

## 8.1 Pipeline

```
Integración continua (automática, GitHub Actions), en push a main/develop y en cada PR
ci.yml
├─ backend      ruff → alembic upgrade head + check → pytest --cov (mínimo 64 %)
├─ frontend     eslint → tsc → vitest --coverage (mínimo 91 % de líneas) → build
├─ auditoria    pip-audit (uv.lock) + pnpm audit --prod (altas y críticas)
├─ mobile       tsc + expo lint (app móvil, fuera del alcance)
├─ dependencias dependency-review (solo en PR)
└─ rama-origen  a main solo desde develop o hotfix/* (solo en PR)
sonarqube.yml   análisis de SonarCloud (Quality Gate)

Despliegue (manual en la VM; ningún workflow entra al servidor), §8.4
respaldo → git checkout <commit> → build → up --wait → salud y prueba de humo
```

| Workflow | Evento | Etapas | Resultado |
|---|---|---|---|
| [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) | push a `main` y `develop`, todo pull request, `workflow_dispatch` | `backend`: lint → migraciones → pruebas con cobertura; `frontend`: lint → tipos → pruebas con cobertura → build; `auditoria`: dependencias vulnerables; `mobile`, `dependencias` y `rama-origen` (los dos últimos solo en PR) | Checks con el mismo nombre. Últimas ejecuciones en `main` en verde: 27/11/2026 (`b662e41`) y 01/12/2026 (`c7b8735`) |
| [`.github/workflows/sonarqube.yml`](../../../.github/workflows/sonarqube.yml) | push a `main` y `develop`, pull request | Análisis estático | Quality Gate de SonarCloud |
| Despliegue automatizado (`release.yml`, imágenes en GHCR) | — | No se usa | Decisión del responsable (27/11/2026, commit `4932e3d`): se retiraron los workflows de despliegue, restauración y comprobación SSH; el despliegue es manual (§8.4) y las imágenes se construyen en el servidor |

Enlaces a los workflows en el repositorio: [`ci.yml`](../../../.github/workflows/ci.yml),
[`sonarqube.yml`](../../../.github/workflows/sonarqube.yml) y
[`dependabot.yml`](../../../.github/dependabot.yml).

Reglas de protección:

| Regla | Configuración |
|---|---|
| Rama `main` | Rulesets `CODEOWNER` (`main` y `develop`: PR obligatorio, sin force-push, checks `backend`, `frontend` y `auditoria`), `main-pr-ci` (`main`: PR y checks `backend`, `frontend`, `auditoria`, `mobile`, `dependencias` y `rama-origen`) y `ramas-main-develop` (sin borrado ni force-push). Activos y comprobados el 18/11/2026 ([`github-reglas-2026-11-18.json`](../../evidencias/github-reglas-2026-11-18.json)); el rechazo de un PR con regresión está en §8.3. **Estado al 02/12/2026: los cuatro rulesets están deshabilitados** (`enforcement: disabled`, `gh api repos/RehnieyAl/Rehni-Market/rulesets`), así que hoy no bloquean un push directo. Volver a activarlos requiere autorización del responsable |
| Ambiente `produccion` | Creado el 18/11/2026: revisor obligatorio y despliegue solo desde etiquetas `v*`. Ya no lo usa ningún workflow; conserva secretos de llaves SSH de la arquitectura retirada (§8.2) |
| Etiquetas | Ruleset `versiones` sobre `refs/tags/v*` (impide crear, mover y borrar etiquetas salvo al administrador): activo el 18/11/2026, deshabilitado al 02/12/2026 como los demás |

## 8.2 Secretos y variables del pipeline

| Nombre | Tipo | Ámbito | Para qué | Quién lo rota |
|---|---|---|---|---|
| `SONAR_TOKEN` | Secreto | Repositorio | Análisis de SonarCloud (`sonarqube.yml`) | Responsable técnico (regenerar en SonarCloud) |
| `GITHUB_TOKEN` | Automático | Cada ejecución | Comentarios de SonarCloud en el PR | GitHub (vence al terminar el job) |
| Variables de CI del job `backend` | Valores ficticios en el propio `ci.yml` | Workflow | PostgreSQL de servicio del job (`rehni_test`) y `SECRET_KEY: ci-only-not-a-secret` | No son secretos |
| `AZURE_DEPLOY_SSH_KEY`, `AZURE_BACKUP_SSH_KEY`, `AZURE_RESTORE_SSH_KEY`, `AZURE_SSH_HOST`, `AZURE_SSH_PORT`, `AZURE_SSH_KNOWN_HOSTS` | Secreto | Ambientes `produccion` y `produccion-restore` | Ninguno: eran de los workflows de despliegue y restauración retirados el 27/11/2026, y las cuentas `deploy` y `backup-restore` ya no existen en la VM | Responsable técnico: borrarlos (requiere su autorización) |

## 8.3 Evidencia de ejecución

| Evento | Enlace a la ejecución | Duración | Resultado |
|---|---|---|---|
| Pull request con regresión: [PR #67](https://github.com/RehnieyAl/Rehni-Market/pull/67), Dependabot sube `bcrypt` 3.2.2 → 5.0.0 | [run 44021492520](https://github.com/RehnieyAl/Rehni-Market/actions/runs/44021492520) (17/11/2026) | 4 min 23 s | **Rechazado**: job `backend` en rojo (`ValueError: password cannot be longer than 72 bytes`, passlib no es compatible con bcrypt 5; `Coverage failure: total of 45.90 is less than fail-under=64.00`). El ruleset bloqueó el merge y el PR se cerró sin integrar |
| CI en `main` tras liberar `v1.0.1` | [run 44023670196](https://github.com/RehnieyAl/Rehni-Market/actions/runs/44023670196) (commit `723f138`, 17/11/2026 05:22 UTC) | 6 min 15 s | Verde: `backend`, `frontend` y `auditoria` |
| CI en `main`, segunda ejecución seguida | [run 44103349861](https://github.com/RehnieyAl/Rehni-Market/actions/runs/44103349861) (commit `0c19dff`, 17/11/2026 14:27 UTC) | 8 min 44 s | Verde |
| CI en `develop` | [run 44167682455](https://github.com/RehnieyAl/Rehni-Market/actions/runs/44167682455) (commit `1022695`) | 8 min 14 s | Verde |
| Liberación `v1.0.1` | [release v1.0.1](https://github.com/RehnieyAl/Rehni-Market/releases/tag/v1.0.1) (etiqueta sobre `45ea99d`, 17/11/2026 05:19 UTC) | — | Release publicado a mano (`gh release create`); no hay workflow de liberación por decisión del 27/11/2026 |
| Rollback a `v1.0.0` y vuelta a `0c19dff` (v1.0.1) | Manual en la VM, 18/11/2026 ([`rollback-v1.0.1-v1.0.0-2026-11-18.txt`](../../evidencias/rollback-v1.0.1-v1.0.0-2026-11-18.txt)) | 26 s a v1.0.0 y 18 s de vuelta; el sitio se cae ~14 s en cada `up` | Salud 200, JWT inválido 401 y sitio 200 en cada paso; `verificar-redes.sh` 42 pasan, 0 fallan. La prueba de humo completa con la cuenta de comprador se corrió en la instalación del 27/11/2026: 7 pasan, 0 fallan |

## 8.4 Procedimiento de despliegue y rollback

### En la nube

1. Fusionar a `main` por PR con los checks en verde.
2. Actualizar [`CHANGELOG.md`](../../../CHANGELOG.md) (con «Al actualizar»), crear la etiqueta `vX.Y.Z` y publicar el release.
3. En la VM, seguir «En el servidor».

### En el servidor

El responsable (`rehnimarket`) despliega a mano en `/home/rehnimarket/opt/Rehni-Market` con la tabla
«Actualización» del entregable de la semana 4 (§5.2): respaldo previo con `bash scripts/respaldar.sh`,
`git checkout <commit>`, compilación de una imagen a la vez, `docker compose up -d --wait`, salud y prueba de
humo. Así se hicieron el rollback cronometrado del 18/11/2026 (§8.3) y la instalación del 27/11/2026.

El repositorio incluye además [`scripts/deploy_rehnimarket.sh`](../../../scripts/deploy_rehnimarket.sh), que
automatiza esos pasos: exige un respaldo `verificado` de la versión desplegada, cambia de commit, espera la
salud y vuelve solo al código anterior si falla y no hubo migraciones (con migraciones se detiene y pide una
restauración decidida por una persona). Se probó en un entorno aislado con contenedores desechables
([`simulacion-respaldo-restore-2026-11-26.md`](../../evidencias/simulacion-respaldo-restore-2026-11-26.md));
en producción no se ha usado.

### Migraciones compatibles hacia atrás

¿Qué regla sigue tu equipo? ¿Alguna migración existente impide el rollback? No se usa `alembic downgrade`; cada migración se clasifica antes de liberar (entregable de la semana 4, §5.2) y, si no es compatible, el rollback restaura el respaldo previo. Impiden el rollback sin restaurar: `d4e5f6a7b8c9` (borra columnas de `advertisements`) y `a7c4e1f9b2d8` si alguna empresa queda en `NEEDS_UPDATE`. Entre `v1.0.0` y `v1.0.1` no hay migraciones.

## 8.5 Monitoreo

| Monitor | Tipo | Objetivo | Intervalo | Reintentos | Qué hace el responsable |
|---|---|---|---|---|---|
| Salud de contenedores | Healthcheck de Docker (interno) | Los cinco servicios ([semana 5](../semana-05-configuracion-y-pruebas-en-servidor/entregable-s05-configuracion-y-verificacion.md), §6.2) | El del compose | El del compose; `restart: unless-stopped` | `docker compose ps` y `docker compose logs <servicio>`; runbook [`salud-en-rojo.md`](../../runbooks/salud-en-rojo.md) |
| Backend fuera de rotación | Health check activo de Caddy (interno) | `/health/database` cada 5 s ([`caddy/Caddyfile`](../../../caddy/Caddyfile)) | 5 s | Reintenta la petición hasta 30 s (`lb_try_duration`) | Igual |
| Comprobación externa | Manual, desde el equipo del responsable | `https://apirehnimarket.duckdns.org/health/database`, `https://rehnimarket.duckdns.org/`, vigencia del certificado y puertos cerrados | En cada revisión y después de cada despliegue | — | Runbook [`salud-en-rojo.md`](../../runbooks/salud-en-rojo.md); si coincide con un despliegue, volver a la versión anterior |

Versión desplegada: se consulta en el servidor con `git -C /home/rehnimarket/opt/Rehni-Market describe --tags --always`
y queda en el `manifest.json` de cada respaldo; la API no tiene un endpoint de versión.

Comprobación externa del 02/12/2026 ([`estado-servidor-2026-12-02.txt`](../evidencias/estado-servidor-2026-12-02.txt)):

```
https://rehnimarket.duckdns.org/  200
https://apirehnimarket.duckdns.org/health/database  200
issuer=C=US, O=Let's Encrypt, CN=YE2
notAfter=Feb 25 18:49:10 2027 GMT
puerto 5432 cerrado o filtrado   (igual 5433, 6432, 8000, 9000 y 9001)
```

Monitor externo con alertas (p. ej. Uptime Kuma fuera de la VM, con latido del respaldo): no implementado.
Queda como mejora opcional; mientras tanto, una caída se detecta en la revisión manual o por un reporte de
usuario (plan §9.2).
