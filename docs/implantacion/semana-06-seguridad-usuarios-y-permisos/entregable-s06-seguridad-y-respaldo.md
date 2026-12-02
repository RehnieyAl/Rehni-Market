# Entregable S06 — Seguridad, Usuarios y Plan de Respaldo Final

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del software | 1.0.1 (en producción, commit `b662e41` de `main`) |
| Fecha | 2026-11-18 (estado revisado el 2026-12-02) |

---

## 7.1 Usuarios del sistema operativo

Decisión del responsable (27/11/2026, commits `815204f` y `4932e3d`): el servidor se administra con una
sola cuenta y las operaciones (despliegue, respaldo y restauración) son manuales. Las cuentas de servicio
de la propuesta anterior (`deploy`, `backup-restore`, `rehniops`) ya no existen (comprobado el 02/12/2026:
[`estado-servidor-2026-12-02.txt`](../evidencias/estado-servidor-2026-12-02.txt)).

| Cuenta | Tipo | Persona o servicio | Grupos | Inicia sesión | `sudo` permitido |
|---|---|---|---|:---:|---|
| `rehnimarket` (única cuenta de administración; dueña del proyecto y de los respaldos) | Persona | Responsable técnico | `sudo`, `docker`, `adm`, `lxd` | Solo con llave SSH (una llave en `authorized_keys`; contraseña bloqueada, `passwd -S` = `L`) | Todo, sin contraseña (`(ALL) NOPASSWD: ALL`, configuración de la imagen de Azure). Se acepta porque el único acceso es por llave |
| `root` | Sistema | — | — | No (`PermitRootLogin no` en `/etc/ssh/sshd_config.d/10-endurecer.conf` desde el 18/11/2026) | — |

No hay cuentas de servicio: ningún proceso automático entra al servidor.

Archivos y carpetas sensibles (02/12/2026):

| Ruta | Dueño:grupo | Permisos | Por qué |
|---|---|:---:|---|
| `/home/rehnimarket/opt/Rehni-Market` | `rehnimarket:rehnimarket` | 775 | Clon del repositorio; no tiene secretos fuera del `.env` |
| `/home/rehnimarket/opt/Rehni-Market/.env` | `rehnimarket:rehnimarket` | 600 | Todos los secretos de la app ([semana 4](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md), §5.2, paso 8) |
| `/home/rehnimarket/backups/rehnimarket` | `rehnimarket:rehnimarket` | 700 | Respaldos con datos personales |
| `/home/rehnimarket/.ssh/authorized_keys` | `rehnimarket` | 600 | Llave pública del administrador |
| `/etc/rehnimarket/ops.env` | `root:root` | 644 | Rutas de operación de los scripts; sin secretos |
| `/var/log/rehnimarket` | `rehnimarket:rehnimarket` | 750 | Registro de respaldos y restauraciones |

## 7.2 Acceso remoto y firewall

```
# /etc/ssh/sshd_config.d/10-endurecer.conf · 2026-11-18 19:36:41 UTC (docs/evidencias/sshd-y-cron-2026-11-18.txt)
PermitRootLogin no

# sudo sshd -t → sintaxis OK; systemctl reload ssh; sudo sshd -T:
permitrootlogin no
pubkeyauthentication yes
passwordauthentication no
# sesión nueva por llave después del reload: OK (19:36:47 UTC)
# antes del cambio (19:24:50 UTC, docs/evidencias/seguridad-vm-2026-11-18.txt): permitrootlogin without-password
```

```
# sudo ufw status verbose · 2026-11-18 19:24:50 UTC
Status: inactive
# UFW no está activo (sigue así el 02/12/2026): el filtro de entrada es el grupo de seguridad de red (NSG)
# de Azure, y los servicios internos solo escuchan en 127.0.0.1 o no publican puertos. UFW como segunda
# capa queda como mejora opcional.
# Puertos en escucha del host (ss -tln, sin loopback): 0.0.0.0:22, 0.0.0.0:80, 0.0.0.0:443 y [::] en los mismos
# Efecto del NSG comprobado desde Internet (sin la captura del portal):
#   27/11/2026 18:54 UTC: 22, 5433, 8000, 9000 y 9001 cerrados o filtrados (docs/evidencias/implantacion-2026-11-27/verificaciones-externas.txt)
#   01/12/2026 17:33 UTC: 5432, 5433, 6432, 8000, 9000 y 9001 cerrados o filtrados; 22 responde solo desde la red del
#   responsable (docs/implantacion/evidencias/verificaciones-externas-2026-12-01.txt)
#   02/12/2026 18:25 UTC: 5432, 5433, 6432, 8000, 9000 y 9001 cerrados o filtrados; en el host solo escuchan
#   22, 80 y 443 fuera de 127.0.0.1 (docs/implantacion/evidencias/estado-servidor-2026-12-02.txt)
[PENDIENTE: captura de las reglas de entrada del NSG en el portal de Azure (VM → Redes), sin la IP del administrador]
```

| Puerto | Abierto | Justificación |
|---|:---:|---|
| 22/TCP | Sí, solo desde `<ip-del-administrador>` en el NSG | Administración con llave |
| 80/TCP | Sí | Let's Encrypt (HTTP-01) y redirección a HTTPS |
| 443/TCP y 443/UDP | Sí | HTTPS y HTTP/3 (Caddy) |
| 5432, 5433 | No | PostgreSQL solo en `127.0.0.1:5433` (`POSTGRES_BIND`) |
| 6432, 9000, 9001 | No | PgBouncer y MinIO no publican puertos en el host |
| 8000 | No | API solo en `127.0.0.1` (`BACKEND_BIND`) |

Evidencia de que la base de datos no está expuesta (`docker compose ps` y prueba desde otro equipo):

```
# VM de Azure · 2026-11-17 01:06:02 UTC · bash scripts/verificar-redes.sh (docs/evidencias/verificacion-redes-produccion-2026-11-17.txt)
  ✅ Postgres solo publicado en 127.0.0.1 (docker port: 127.0.0.1:5433 )
  ✅ Postgres no escucha en 0.0.0.0/[::]:5433 (ss -tln)
  ✅ pgbouncer y minio sin puertos publicados en el host
  ✅ backend sin publicar en 0.0.0.0/[::] (docker port: 127.0.0.1:8000 )
  ✅ Nada escucha en 0.0.0.0/[::] en 8000, 6432, 9000 ni 9001 del host (ss -tln)
  ✅ Solo frontend (Caddy) publica puertos fuera de 127.0.0.1
  ✅ Caddy → postgres:5432 no conecta
  ✅ Caddy → pgbouncer:6432 no conecta
Resultado: 41 pasan, 0 fallan

# Desde otro equipo · 2026-11-18 19:25:00 UTC (docs/evidencias/puertos-desde-fuera-2026-11-18.txt)
puerto 22: abierto
puerto 80: abierto
puerto 443: abierto
puerto 5432: cerrado o filtrado (no conecta en 5 s)
puerto 5433: cerrado o filtrado (no conecta en 5 s)
puerto 6432: cerrado o filtrado (no conecta en 5 s)
puerto 8000: cerrado o filtrado (no conecta en 5 s)
puerto 9000: cerrado o filtrado (no conecta en 5 s)
puerto 9001: cerrado o filtrado (no conecta en 5 s)
```

## 7.3 Roles de la base de datos

| Rol | Privilegios | No puede | Lo usa | Dónde vive su contraseña |
|---|---|---|---|---|
| `POSTGRES_USER` (`rehnimarket`) | Superusuario: la imagen oficial de PostgreSQL lo crea así (`rolsuper = t`, comprobado el 02/12/2026) | — | La app (por PgBouncer), Alembic y `pg_dump` | `/home/rehnimarket/opt/Rehni-Market/.env` (600) |

Script de roles de base de datos: no hay. La app, las migraciones y el respaldo usan el mismo rol. Separar un rol de aplicación sin DDL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) de un rol dueño para las migraciones es la incidencia [#44](https://github.com/RehnieyAl/Rehni-Market/issues/44), abierta, y queda como mejora fuera de esta entrega. [`deploy/sql/crear-roles.sql`](../../../deploy/sql/crear-roles.sql) crea los roles de la aplicación (`user`, `company`, `admin`, `owner`) en la tabla `roles`, no roles de PostgreSQL.

¿Cómo se aplican las migraciones con el rol dueño en tu despliegue? El backend ejecuta `alembic upgrade head` al arrancar con `URL_DATABASE` (conexión directa a `postgres:5432`, `command` del servicio `backend` en `docker-compose.yml`), con el mismo rol `POSTGRES_USER` que usa la app.

## 7.4 Pruebas de privilegios

| Rol | Operación | Esperado | Obtenido |
|---|---|:---:|---|
| Sin token | `GET /cart` | ❌ 401 | 401 (`smoke-test.sh`, paso 3) |
| `user` y `company` | `GET /admin/dashboard/get-users` | ❌ 403 | 403 (`test_user_cannot_reach_admin_area`, `test_company_cannot_reach_admin_area`) |
| `user` con un JWT viejo que dice `admin` | Área admin | ❌ 403 | 403 (`test_stale_admin_claim_does_not_grant_admin_access`: el rol se lee de la base) |
| Cualquiera | Crear un segundo owner en la base | ❌ | `duplicate key … uq_users_single_owner` en producción ([evidencia](../../evidencias/owner-unico-produccion-2026-11-17.txt)) |
| Rol de BD de la app | `DROP TABLE <tabla>` | ❌ | ✅ hoy: el rol es superusuario. Riesgo conocido, incidencia #44 (mejora fuera de esta entrega) |

## 7.5 Inventario de secretos

| Secreto | Da acceso a | Dónde vive (cada ambiente) | Permisos | Quién lo lee | Cómo se rota |
|---|---|---|---|---|---|
| `SECRET_KEY` | Firma de todos los JWT | `.env` de cada ambiente (distinto en producción) | 600 | Backend | Nuevo valor + `docker compose up -d backend` (cierra todas las sesiones) |
| `POSTGRES_PASSWORD` | Toda la base | `.env` (en `POSTGRES_PASSWORD`, `URL_DATABASE` y `URL_DATABASE_POOLED`) | 600 | PostgreSQL, PgBouncer, backend | `ALTER ROLE … PASSWORD` y actualizar las tres variables; reiniciar `pgbouncer` y `backend` |
| `MINIO_ROOT_PASSWORD` | Imágenes y certificados | `.env` | 600 | MinIO, backend | Cambiar y reiniciar los dos servicios |
| `GMAIL_APP_PASSWORD` | Cuenta de correo transaccional | `.env` | 600 | Backend | Revocar en la cuenta de Google y emitir otra |
| Llave SSH de la VM | Servidor completo | llave privada del administrador en `~/.ssh/` de su equipo (la pública en Azure) | 600 | Administrador | Llave nueva en Azure («Restablecer contraseña» → llave) y borrar la anterior de `authorized_keys` |
| Token de DuckDNS | Cambiar la IP de los dos dominios | Cuenta de DuckDNS; no está en la VM ni en el repositorio | — | Administrador | Regenerar en <https://www.duckdns.org> |
| `SONAR_TOKEN` | Análisis de SonarCloud | Secretos del repositorio en GitHub | — | Workflow `sonarqube.yml` | Regenerar en SonarCloud y actualizar el secreto ([semana 7](../semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.md), §8.2) |
| Copia del `.env` de producción | Todos los secretos de la app | Equipo del responsable (`.env.produccion`, 600); no está en el repositorio | 600 | Administrador | Se reemplaza al rotar cualquiera de los secretos de arriba |
| Secretos de los ambientes `produccion` y `produccion-restore` de GitHub (`AZURE_*_SSH_KEY`, host, puerto y `known_hosts`) | Ninguno vigente: son llaves de las cuentas `deploy` y `backup-restore`, que ya no existen en la VM | GitHub (ambientes) | — | Ningún workflow (se retiraron el 27/11/2026) | Restos de la arquitectura retirada: borrarlos de GitHub (requiere autorización del responsable) |

Revisión del historial del repositorio (comando usado y resultado):

```
$ git log --all --diff-filter=A --name-only --format= | grep -E '(^|/)\.env(\.[a-z]+)?$' | grep -v example
RehniMarket-mobile/.env        ← solo EXPO_PUBLIC_API_URL (URL pública, no es secreto); revisión del 16/11/2026

$ docker run --rm -v "$PWD:/repo:ro" ghcr.io/gitleaks/gitleaks:v8.28.0 git /repo --redact
# 2026-12-01 17:41 UTC · rama develop (b705bf9) · 213 commits, ~138,6 MB en 27,3 s · 12 coincidencias
#  1 en scripts/ops/qa-simulacion.sh (0bd5765): contraseña desechable de un contenedor temporal de QA → falso positivo
# 11 en RehniMarket-frontend/.pnpm-store/ (4793cf7): código de dependencias npm (nombres de variables,
#    huellas de llaves públicas y el JWT de ejemplo de jwt.io) → falsos positivos
# Secretos reales: 0 · rotaciones necesarias: ninguna
# Detalle: docs/implantacion/evidencias/gitleaks-historial-2026-12-01.md
```

---

## 3. Plan de respaldo final (reemplaza la versión de la semana 2)

| Campo | Valor |
|---|---|
| Qué se respalda | Base PostgreSQL (`pg_dump -Fc`) y bucket `uploads` de MinIO, en una carpeta por respaldo `<AAAAMMDDTHHMMSSZ>_<sha12>` con `manifest.json` (fecha UTC, commit, revisión de Alembic, conteos y estado), `SHA256SUMS` y verificación del dump con `pg_restore -l` ([`scripts/backup_rehnimarket.sh`](../../../scripts/backup_rehnimarket.sh), envoltorio [`scripts/respaldar.sh`](../../../scripts/respaldar.sh)). El `.env` no entra: el original está en el equipo del responsable |
| RPO / RTO acordados | 24 h / 4 h ([semana 2](../semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md), §3.2) [PENDIENTE: aceptación del cliente en el acta] |
| Herramienta | `pg_dump` y copia del bucket con `sha256sum`, sin cifrado |
| Usuario del sistema y rol de base que lo ejecutan | `rehnimarket` (grupo `docker`) y el rol `POSTGRES_USER` (superusuario, §7.3) |
| Cifrado | No: los respaldos no salen de la VM y la carpeta es 700 de `rehnimarket`. La propuesta de cifrar con `age` (04/11/2026) se descartó junto con las copias fuera del sitio |
| Frecuencia | Manual (decisión del 27/11/2026): `bash scripts/respaldar.sh` desde `/home/rehnimarket/opt/Rehni-Market`, una vez al día y antes de cada actualización o restauración. El RPO de 24 h depende de que el responsable lo ejecute a diario: el respaldo más reciente es del 27/11/2026 (consulta del 02/12/2026) |
| Tarea programada | Ninguna. En el crontab de `rehnimarket` queda una línea del esquema anterior (`0 8 * * * cd $HOME/Rehni-Market && bash scripts/respaldar.sh …`) que apunta a una carpeta que no existe y nunca generó respaldos; no forma parte del procedimiento y se retira con autorización del responsable |
| Retención | Ningún respaldo se borra automáticamente; el responsable revisa el espacio libre (`df -h /`) en el mantenimiento mensual |
| Verificación | Cada respaldo queda `verificado` o `fallido` en su manifiesto; `bash scripts/restore_rehnimarket.sh <ID> --verify-only` mensual y tras cada migración |
| Responsable | Responsable técnico |

### 3.1 Regla 3-2-1

| Copia | Medio | Ubicación | ¿Inmutable? |
|---|---|---|:---:|
| Producción | Volúmenes `postgres_data` y `minio_data` | Disco SSD de la VM de Azure | — |
| Copia 1 (respaldos) | Mismo disco de la VM | `/home/rehnimarket/backups/rehnimarket` | No |
| Copia fuera de la VM | — | No hay copia automática; a demanda, `scp -r rehni-prod:backups/rehnimarket/<ID> <destino>` (semana 3, §4.6) | — |

La regla 3-2-1 no se cumple: los respaldos están en el mismo disco que los datos. Riesgo aceptado por el
responsable al simplificar la operación (27/11/2026): si se pierde la VM, se pierden también sus respaldos.

### 3.2 Script y ejecución

Enlace al script en el repositorio: [`scripts/respaldar.sh`](../../../scripts/respaldar.sh) →
[`scripts/backup_rehnimarket.sh`](../../../scripts/backup_rehnimarket.sh) (detiene el backend unos segundos,
copia, verifica y escribe `/var/log/rehnimarket/backup.log` y `auditoria.jsonl`).

Registro de ejecuciones manuales en producción (27/11/2026, [`estado-servidor-2100utc.txt`](../../evidencias/implantacion-2026-11-27/estado-servidor-2100utc.txt)):

```
{"fecha_utc":"2026-11-27T19:44:29Z","operacion":"backup","backup_id":"20261127T194424Z_b662e413e43d","resultado":"verificado","detalle":"43 tablas, 36 objetos", …}
{"fecha_utc":"2026-11-27T20:33:31Z","operacion":"backup","backup_id":"20261127T203326Z_b662e413e43d","resultado":"verificado","detalle":"43 tablas, 36 objetos", …}
```

### 3.3 Procedimiento de restauración de desastre

1. Crear la VM y el DNS: [semana 4](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md), §5.3, pasos 1 a 5.
2. Instalar Docker y clonar en el commit del respaldo (campo `commit` del manifiesto): §5.2, pasos 2 a 6.
3. Recuperar el `.env`: copiar con `scp` el `.env.produccion` del equipo del responsable a `~/opt/Rehni-Market/.env` y `chmod 600 .env`. Las contraseñas deben ser las del respaldo.
4. Traer la carpeta del respaldo: `scp -r <origen>/<ID> rehni-prod:backups/rehnimarket/` y crear `/etc/rehnimarket/ops.env` (§5.2, paso 15).
5. Comprobar la integridad: `bash scripts/restore_rehnimarket.sh <ID> --dry-run` (manifiesto, `SHA256SUMS`, dump y tar).
6. Levantar el stack vacío: `docker compose build backend && docker compose build frontend && docker compose up -d --wait`.
7. Probar el respaldo sin tocar datos: `bash scripts/restore_rehnimarket.sh <ID> --verify-only`.
8. Restaurar: `bash scripts/restore_rehnimarket.sh <ID> --confirm=<ID>` → `OK: restore completo.`
9. Verificar: `docker compose exec backend uv run alembic current` igual a la del manifiesto; conteos de tablas y objetos iguales a los del manifiesto; un solo owner ([`deploy/OWNER.md`](../../../deploy/OWNER.md)); `scripts/smoke-test.sh` → `7 pasan, 0 fallan`.
10. Registrar: `<ID>`, hora de inicio y fin, tiempo total frente al RTO de 4 h y desviaciones del procedimiento.

### 3.4 Restauración probada

Restauraciones reales del responsable en producción, 27/11/2026 (`auditoria.jsonl`, [`estado-servidor-2100utc.txt`](../../evidencias/implantacion-2026-11-27/estado-servidor-2100utc.txt)):

| Respaldo restaurado | Respaldo preventivo | Fin | Tiempo (desde el respaldo preventivo) | Resultado |
|---|---|---|---|---|
| `20261127T194424Z_b662e413e43d` | `20261127T194633Z_b662e413e43d` | 19:46:46 UTC | 13 s | PostgreSQL 43 tablas y MinIO 36 objetos restaurados; base anterior en `rehnimarket_prev` |
| `20261127T194424Z_b662e413e43d` | `20261127T194806Z_b662e413e43d` | 19:48:22 UTC | 16 s | Igual |
| `20261127T203326Z_b662e413e43d` | `20261127T203431Z_b662e413e43d` | 20:34:43 UTC | 12 s | Igual |

El tiempo de restauración está muy por debajo del RTO de 4 h.

Restauración de desastre por otra persona, en un servidor limpio y siguiendo solo §3.3: se hace en el
simulacro de la semana 9 ([`registro-del-simulacro.md`](../semana-09-aceptacion-y-entrega-formal/registro-del-simulacro.md)).
[PENDIENTE: simulacro con un tercero: fecha, quién restauró, `<ID>`, inicio y fin, tiempo frente al RTO, huellas y conteos]
