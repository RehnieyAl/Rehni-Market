# Entregable S06 — Seguridad, Usuarios y Plan de Respaldo Final

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del software | 1.0.1 |
| Fecha | 2026-11-18 |

---

## 7.1 Usuarios del sistema operativo

| Cuenta | Tipo | Persona o servicio | Grupos | Inicia sesión | `sudo` permitido |
|---|---|---|---|:---:|---|
| `<usuario-admin>` (creado por Azure al crear la VM; dueño de `~/Rehni-Market`) | Persona | Responsable técnico | `sudo`, `docker`, `adm`, `lxd` ([`seguridad-vm-2026-11-18.txt`](../../../evidencias/seguridad-vm-2026-11-18.txt)) | Llave SSH | Todo, sin contraseña (`(ALL) NOPASSWD: ALL`). Hallazgo: es la configuración por defecto de la imagen de Azure, con acceso solo por llave; mejora futura: `sudo` con contraseña |
| `root` | Sistema | — | — | No (`PermitRootLogin no` en `/etc/ssh/sshd_config.d/10-endurecer.conf` desde el 18/11/2026; antes, `without-password` por defecto de Azure) | — |
| [PENDIENTE: usuario `respaldo` de servicio (`nologin`) para el cron del respaldo, si se separa del administrador] | Servicio | cron | `docker` | No | Nada |

Archivos y carpetas sensibles:

| Ruta | Dueño:grupo | Permisos | Por qué |
|---|---|:---:|---|
| `~/Rehni-Market` | `<usuario-admin>:<usuario-admin>` | 775 | Clon del repositorio; no tiene secretos fuera del `.env` |
| `~/Rehni-Market/.env` | `<usuario-admin>:<usuario-admin>` | 600 | Todos los secretos de la app ([semana 4](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md), §5.2, paso 8) |
| `~/Rehni-Market/backups/` | `<usuario-admin>:<usuario-admin>` | 700 (`chmod 700` el 18/11/2026; la carpeta la creó el primer respaldo de producción, `2026-11-18_19-25`) | Volcados con datos personales |
| `~/.ssh/authorized_keys` | `<usuario-admin>` | 600 | Llave pública del administrador |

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
# Hallazgo: UFW no está activo; el filtro de entrada es el grupo de seguridad de red (NSG) de Azure.
# Mejora futura: activar UFW con 22, 80 y 443 como segunda capa.
# Puertos en escucha del host (ss -tln, sin loopback): 0.0.0.0:22, 0.0.0.0:80, 0.0.0.0:443 y [::] en los mismos
# Efecto del NSG comprobado desde Internet (sin la captura del portal):
#   27/11/2026 18:54 UTC: 22, 5433, 8000, 9000 y 9001 cerrados o filtrados (docs/evidencias/implantacion-2026-11-27/verificaciones-externas.txt)
#   01/12/2026 17:33 UTC: 5432, 5433, 6432, 8000, 9000 y 9001 cerrados o filtrados; 22 responde solo desde la red del
#   responsable (docs/sena/bc-implantacion/evidencias/verificaciones-externas-2026-12-01.txt)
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
| `POSTGRES_USER` (p. ej. `rehni_app`) | Dueño de la base y de las tablas | — | La app (por PgBouncer) y Alembic | `~/Rehni-Market/.env` (600) |

Enlace al script de roles en el repositorio: [PENDIENTE: no existe. `deploy/sql/roles.sql` con `rehni_owner` (dueño, migraciones) y `rehni_app` (SELECT, INSERT, UPDATE, DELETE, sin DDL ni TRUNCATE), sin contraseñas; incidencia [#44](https://github.com/RehnieyAl/Rehni-Market/issues/44)]

¿Cómo se aplican las migraciones con el rol dueño en tu despliegue? El backend ejecuta `alembic upgrade head` al arrancar con `URL_DATABASE` (conexión directa a `postgres:5432`, `command` del servicio `backend` en `docker-compose.yml`), con el mismo rol `POSTGRES_USER` que usa la app.

## 7.4 Pruebas de privilegios

| Rol | Operación | Esperado | Obtenido |
|---|---|:---:|---|
| Sin token | `GET /cart` | ❌ 401 | 401 (`smoke-test.sh`, paso 3) |
| `user` y `company` | `GET /admin/dashboard/get-users` | ❌ 403 | 403 (`test_user_cannot_reach_admin_area`, `test_company_cannot_reach_admin_area`) |
| `user` con un JWT viejo que dice `admin` | Área admin | ❌ 403 | 403 (`test_stale_admin_claim_does_not_grant_admin_access`: el rol se lee de la base) |
| Cualquiera | Crear un segundo owner en la base | ❌ | `duplicate key … uq_users_single_owner` en producción ([evidencia](../../../evidencias/owner-unico-produccion-2026-11-17.txt)) |
| Rol de BD de la app | `DROP TABLE <tabla>` | ❌ | ✅ hoy, porque es dueño: [PENDIENTE: repetir con `rehni_app` tras cerrar #44] |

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
| Llave `age` del respaldo | Copias 2 y 3 | [PENDIENTE: gestor de contraseñas del responsable, fuera del servidor] | — | Administrador | Generar llave nueva y recifrar las copias vigentes |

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
# Detalle: docs/sena/bc-implantacion/evidencias/gitleaks-historial-2026-12-01.md
```

---

## 3. Plan de respaldo final (reemplaza la versión de la semana 2)

| Campo | Valor |
|---|---|
| Qué se respalda | Base PostgreSQL (`pg_dump -F c -Z 6`) y bucket `uploads` de MinIO (`mc mirror` + `.tar.gz`), con el mismo `TS` y un `.sha256` cada uno ([`scripts/backup_rehnimarket.sh`](../../../../scripts/backup_rehnimarket.sh), envoltorio [`scripts/respaldar.sh`](../../../../scripts/respaldar.sh)). El `.env` no entra en el respaldo: se guarda cifrado fuera del servidor |
| RPO / RTO acordados | 24 h / 4 h ([semana 2](../semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md), §3.2) [PENDIENTE: aceptación del cliente en el acta] |
| Herramienta | `pg_dump` + `mc mirror` con `sha256sum`; cifrado con `age` para las copias que salen del servidor (decisión del 04/11/2026) |
| Usuario del sistema y rol de base que lo ejecutan | `<usuario-admin>` (grupo `docker`) y rol `POSTGRES_USER`. [PENDIENTE: rol de solo lectura para `pg_dump` tras cerrar #44] |
| Cifrado y dónde vive la contraseña | [PENDIENTE: implementar `age -r <llave-publica>` sobre el `.dump` y el `.tar.gz` antes de copiarlos fuera; llave privada solo en el gestor de contraseñas del responsable] |
| Horario (línea de cron) | `0 8 * * * cd $HOME/Rehni-Market && bash scripts/respaldar.sh >> backups/cron.log 2>&1` (08:00 UTC = 03:00 en Colombia; la VM está en `Etc/UTC` con NTP), instalada el 18/11/2026 ([`sshd-y-cron-2026-11-18.txt`](../../../evidencias/sshd-y-cron-2026-11-18.txt)) |
| Retención | 7 respaldos más recientes de cada tipo (`KEEP_DAILY=7`, `scripts/backup_rehnimarket.sh`) |
| Verificación automática | `sha256sum` en cada respaldo; `bash scripts/restore_rehnimarket.sh <TS> --verify-only` mensual y tras cada migración |
| Responsable | Responsable técnico |

### 3.1 Regla 3-2-1

| Copia | Medio | Ubicación | ¿Inmutable? |
|---|---|---|:---:|
| Producción | Volúmenes `postgres_data` y `minio_data` | Disco SSD de la VM de Azure | — |
| Repositorio local | Mismo disco de la VM | `~/Rehni-Market/backups/` | No |
| Copia 2 | Disco externo del administrador | Fuera de Azure, descargada por `scp`/`rsync` con llave | No |
| Copia 3 (fuera del sitio) | Almacenamiento de objetos Backblaze B2 (decisión del 04/11/2026) | Otro proveedor | [PENDIENTE: bucket con bloqueo de objetos] |

[PENDIENTE: implementar las copias 2 y 3 (hoy solo existe la del disco de la VM, que no protege de perder la VM) y anotar la fecha de la primera copia fuera del sitio].

### 3.2 Script y programación

Enlace al script en el repositorio: [`scripts/respaldar.sh`](../../../../scripts/respaldar.sh) →
[`scripts/backup_rehnimarket.sh`](../../../../scripts/backup_rehnimarket.sh) (detiene el backend mientras
copia, rota a 7, escribe `backups/backup.log`).

Log de una ejecución automática:

```
[PENDIENTE: `tail -5 ~/Rehni-Market/backups/cron.log` después de la primera ejecución del cron en la VM]
```

### 3.3 Procedimiento de restauración de desastre

1. Crear la VM y el DNS: [semana 4](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md), §5.3, pasos 1 a 5.
2. Instalar Docker y clonar en la misma etiqueta que tenía producción: §5.2, pasos 2 a 6 (`git checkout <vX.Y.Z>`).
3. Recuperar el `.env`: descifrar la copia guardada fuera del servidor y copiarla con `scp` a `~/Rehni-Market/.env`; `chmod 600 .env`. Las contraseñas deben ser las del respaldo: PostgreSQL guarda la de su volumen.
4. Traer el respaldo: copiar `rehni_market_postgres_<TS>.dump`, `rehni_market_minio_<TS>.tar.gz` y sus `.sha256` a `~/Rehni-Market/backups/postgres/` y `backups/minio/` (descifrar con `age -d` si vienen de la copia 2 o 3).
5. Comprobar las huellas: `(cd backups/postgres && sha256sum -c rehni_market_postgres_<TS>.dump.sha256)` y lo mismo en `backups/minio/` → `La suma coincide`.
6. Levantar el stack vacío: `docker compose build backend && docker compose build frontend && docker compose up -d --wait`. Crea el rol `POSTGRES_USER` (dueño) y el esquema de la versión.
7. Probar el respaldo sin tocar nada: `bash scripts/restore_rehnimarket.sh <TS> --verify-only` → `OK`.
8. Restaurar: `bash scripts/restore_rehnimarket.sh <TS>` → `OK: restore completo.` Los roles de la app (`user`, `company`, `admin`, `owner`) y el owner vienen en el volcado; el rol de base es el del `.env`.
9. Verificar: `docker compose exec backend uv run alembic current` = la del respaldo; conteos de `roles`, `users`, `products`, `orders` iguales a los anotados; consulta de owner de [`deploy/OWNER.md`](../../../../deploy/OWNER.md) §4 = una fila; `scripts/smoke-test.sh` → `7 pasan, 0 fallan`.
10. Registrar: `TS`, hora de inicio y fin, tiempo total frente al RTO de 4 h y desviaciones del procedimiento.

### 3.4 Restauración probada

| Campo | Valor |
|---|---|
| Fecha | [PENDIENTE: fecha de la restauración por un tercero (simulacro de la semana 9)] |
| Quién restauró (rol en el equipo) | [PENDIENTE: tercero, compañero o instructor; equipo de 1 persona] |
| Instantánea usada y repositorio | [PENDIENTE: `TS` del respaldo de producción usado] |
| Inicio / fin | [PENDIENTE] |
| Tiempo total vs RTO | [PENDIENTE: tiempo medido / 4 h] |

Huellas antes y después:

```
[PENDIENTE: sha256sum -c de los dos archivos y conteos por tabla en origen y en la base restaurada]
```

Problemas encontrados y cambios hechos al procedimiento: [PENDIENTE: lo que salga de la prueba].
