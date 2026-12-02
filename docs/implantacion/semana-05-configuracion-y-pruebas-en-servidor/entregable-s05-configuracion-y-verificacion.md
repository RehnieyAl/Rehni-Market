# Entregable S05 — Configuración, Verificación y Migración Ejecutada

| Campo | Valor |
|---|---|
| Proyecto | RehniMarket |
| Equipo | 1 persona: Yeinher Jose Algarin Cardozo, aprendiz ADSO, ficha 3171618 |
| Versión del software | 1.0.1 |
| Fecha | 2026-11-18 |

---

## 6.1 Inventario de configuración

| Variable | ¿Secreto? | Desarrollo | Servidor | Nube | Si falta… |
|---|:---:|---|---|---|---|
| `POSTGRES_PASSWORD` | Sí | `.env` | `/home/rehnimarket/opt/Rehni-Market/.env` (600), generada con `openssl rand` | La misma VM | PostgreSQL no inicializa el volumen; el backend no conecta |
| `URL_DATABASE` / `URL_DATABASE_POOLED` | Sí (llevan la contraseña) | `.env` | Mismo archivo (600) | La misma VM | El backend no arranca, con un error de SQLAlchemy y no con un mensaje propio. Un mensaje propio en `app/Config.py` queda como mejora opcional, fuera de esta entrega |
| `SECRET_KEY` | Sí | `.env` | Mismo archivo (600) | La misma VM | **Arranca** y falla después: el login responde error al firmar el JWT. Validarla al arrancar queda como mejora opcional, fuera de esta entrega (cambio de código) |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` | Sí | `.env` | Mismo archivo (600) | La misma VM | MinIO no pasa el healthcheck y el backend no arranca (`depends_on` healthy) |
| `GMAIL_USERNAME` / `GMAIL_APP_PASSWORD` | Sí | `.env` | Mismo archivo (600), contraseña de aplicación propia de producción | La misma VM | Arranca; no salen los códigos de verificación y el registro queda bloqueado |
| `SITE_ADDRESS` / `API_ADDRESS` | No | `localhost` / `api.localhost` | `rehnimarket.duckdns.org` / `apirehnimarket.duckdns.org` | La misma VM | Caddy sirve los nombres de desarrollo |
| `VITE_API_URL` | No (se compila en el build) | `https://api.localhost` | `https://apirehnimarket.duckdns.org` | La misma VM | La web no llega a la API |
| `CORS_EXTRA_ORIGINS` | No | Orígenes locales | `https://rehnimarket.duckdns.org` | La misma VM | El navegador bloquea las llamadas a la API |
| `BACKEND_CPUS` / `POSTGRES_CPUS` / `UVICORN_WORKERS` | No | Por defecto (4 / 3 / 3) | `2` / `1.5` / `2` ([`deploy/README.md`](../../../deploy/README.md) §3) | La misma VM | Con los valores por defecto Docker no crea los contenedores en 2 vCPU |
| `PGBOUNCER_MAX_CLIENT_CONN` | No | Por defecto (1200) | `200` | La misma VM | Si queda por debajo de (pool + overflow) × workers, el backend no arranca **con mensaje claro** (`app/Config.py`) |
| `RATE_LIMIT_ENABLED` / `FORWARDED_ALLOW_IPS` | No | `false` / `172.30.0.10` | `true` / `172.30.0.10` | La misma VM | Sin límite de peticiones por IP |
| `DOCS_ENABLED` | No | `true` | `false` | La misma VM | Swagger oculto (valor por defecto) |
| `RUN_SEED` y cuentas del seed | Sí (contraseñas del seed) | `true` con cuentas de desarrollo | `false`, cuentas vacías | La misma VM | Sin datos de demo; los datos base se crean igual (#53) |

## 6.2 Servicios

| Servicio | Imagen / versión | Depende de | Política de reinicio | Healthcheck | Rotación de logs |
|---|---|---|---|---|---|
| `minio` | `cgr.dev/chainguard/minio` fijada por digest | — | `unless-stopped` | `mc ready local` | Sin `logging:` en `docker-compose.yml`: el daemon usa `json-file` sin límite de tamaño (no hay `/etc/docker/daemon.json`, comprobado el 02/12/2026). Mitigación: revisar el disco con `df -h /` en el mantenimiento mensual; limitar el tamaño con `logging:` queda como mejora opcional (cambio en el compose) |
| `postgres` | `postgres:17-alpine` | `minio` (healthy) | `unless-stopped` | `pg_isready` | Igual |
| `pgbouncer` | `edoburu/pgbouncer:latest` | `postgres` (healthy) | `unless-stopped` | `psql -c 'SELECT 1'` a `:6432` | Igual |
| `backend` | `rehni-market-backend` (build, `python:3.13-slim`) | `postgres`, `minio`, `pgbouncer` (healthy) | `unless-stopped` | `GET /health/database` = 200 | Igual |
| `frontend` | `rehni-market-frontend` (build `node:22-alpine` → `caddy:2.11-alpine`) | `backend` (healthy) | `unless-stopped` | `wget http://127.0.0.1:8081/` (sitio interno, no publicado) | Igual |

## 6.3 Endpoint de salud

| Campo | Valor |
|---|---|
| Ruta | `GET /health/database` ([`RehniMarket-backend/app/routers/HealthRouter.py`](../../../RehniMarket-backend/app/routers/HealthRouter.py)) |
| Dependencias que verifica | Conexión a PostgreSQL (`db_test()`) |
| Respuesta si está sano | `200` con `{"Base de datos":"OK"}` (producción, 18/11/2026: [`docs/evidencias/hosting-produccion-2026-11-18.txt`](../../evidencias/hosting-produccion-2026-11-18.txt)) |
| Respuesta si falla una dependencia | `503` con `{"Base de datos":"ERROR", …}`: el healthcheck de Docker marca `unhealthy` y Caddy lo saca de rotación (health check activo cada 5 s, [`caddy/Caddyfile`](../../../caddy/Caddyfile)) |

## 6.4 Pruebas

### Prueba de humo

Verificaciones incluidas:

| # | Verificación | Resultado esperado |
|---|---|---|
| 1 | `GET /health/database` | 200 |
| 2 | `GET /public/products?limit=1` | 200 con `total` |
| 3 | `GET /cart` sin token | 401 |
| 4 | Login con correo inexistente `@example.com` (verificación propia: credenciales erróneas) | 400 `INVALID_CREDENTIALS` |
| 5 | Login con la cuenta de prueba | 200 con `access_token` y su rol |
| 6 | `GET /auth/me` con el token (verificación propia: el correo coincide) | 200 |
| 7 | Frontend (`FRONTEND_URL`) | 200 |

Salida contra el servidor y contra la nube:

```
# El servidor y la nube son la misma VM de Azure: una sola corrida cubre los dos.
# Prueba de humo contra producción · 2026-11-27 18:54:41 UTC (docs/evidencias/implantacion-2026-11-27/smoke-produccion.txt)
# BASE_URL=https://apirehnimarket.duckdns.org  FRONTEND_URL=https://rehnimarket.duckdns.org  cuenta de comprador verificada
  [PASA]  GET /health/database -> 200 (Base de datos: OK)
  [PASA]  GET /public/products?limit=1 -> 200 (total=10)
  [PASA]  GET /cart sin token -> 401
  [PASA]  POST /auth/login-user -> 400 INVALID_CREDENTIALS
  [PASA]  POST /auth/login-user -> 200 con access_token (rol: user)
  [PASA]  GET /auth/me -> 200 (correo coincide)
  [PASA]  GET https://rehnimarket.duckdns.org/ -> 200
RESULTADO: 7 pasan, 0 fallan · código de salida: 0
```

### Casos funcionales

| ID | Caso | Pasos | Resultado esperado | Resultado obtenido |
|---|---|---|---|---|
| F-01 | Datos base sin seed | Arrancar con `RUN_SEED=false` y contar roles, categorías y transportadoras | `4\|120\|4` | `4\|120\|4` en producción, 17/11/2026 ([evidencia](../../evidencias/owner-unico-produccion-2026-11-17.txt)) |
| F-02 | Un solo owner | Insertar un segundo owner dentro de `BEGIN … ROLLBACK` | `duplicate key … uq_users_single_owner` | Rechazado y sin cambios, producción 17/11/2026 ([evidencia](../../evidencias/owner-unico-produccion-2026-11-17.txt)) |
| F-03 | Swagger cerrado | `GET https://apirehnimarket.duckdns.org/docs` | 401 | 401, 18/11/2026 ([evidencia](../../evidencias/hosting-produccion-2026-11-18.txt)) |
| F-04 | HTTP redirige a HTTPS | `curl http://rehnimarket.duckdns.org/` | 308 a `https://` | 308 en los dos dominios, 18/11/2026 ([evidencia](../../evidencias/hosting-produccion-2026-11-18.txt)) |
| F-05 | Reinicio del backend sin cortes | `docker compose restart backend` con sondeo cada 0,5 s | Ningún 502/503/504 | 4 × 200, producción 17/11/2026 ([evidencia](../../evidencias/verificacion-redes-produccion-2026-11-17.txt)) |
| F-06 | Base y MinIO aislados de Caddy | Conectar desde `rehni-frontend` a `postgres`, `pgbouncer` y `minio` | Los nombres no resuelven | No resuelven, producción 17/11/2026 ([evidencia](../../evidencias/verificacion-redes-produccion-2026-11-17.txt)) |
| F-07 | Registro y verificación de un comprador | Registrarse en la web y verificar el correo con el código | Cuenta con rol `user` y `verified` | Cumple, 27/11/2026: tras la instalación desde cero (solo roles y owner iniciales) una cuenta de comprador registrada en la web inició sesión con rol `user`; el login exige `verified` (`LoginService.py` responde `EMAIL_NOT_VERIFIED` si no lo está). Prueba de humo, paso 5 ([evidencia](../../evidencias/implantacion-2026-11-27/smoke-produccion.txt)) |

## 6.5 Lista de verificación posterior al despliegue

- [ ] `docker compose ps`: cinco servicios `healthy` y solo `rehni-frontend` en `0.0.0.0`
- [ ] `git describe --tags` = versión que se quería desplegar
- [ ] `curl -fsS https://apirehnimarket.duckdns.org/health/database` → `{"Base de datos":"OK"}`
- [ ] `curl -s -o /dev/null -w '%{http_code}' http://rehnimarket.duckdns.org/` → `308`
- [ ] Certificado de Let's Encrypt vigente: `echo | openssl s_client -connect rehnimarket.duckdns.org:443 -servername rehnimarket.duckdns.org 2>/dev/null | openssl x509 -noout -issuer -enddate`
- [ ] `docker compose exec backend uv run alembic current` = `head` de la versión (`b6d8f0a2c4e6` en el commit `b662e41` de producción)
- [ ] `grep -nE '^[A-Z_]+=.*CAMBIAR' .env` sin resultados y `ls -l .env` = `-rw-------`
- [ ] `scripts/smoke-test.sh` → `7 pasan, 0 fallan`
- [ ] `bash scripts/verificar-redes.sh` → `0 fallan` (reinicia el backend una vez)
- [ ] `bash scripts/respaldar.sh` → `BACKUP_ID=<ID>` y estado `verificado` en `bash scripts/restore_rehnimarket.sh --list`

---

## 2.8 Evidencia de migración ejecutada (se agrega a la sección 2)

| Campo | Valor |
|---|---|
| Origen (tipo y versión) | CSV del sistema anterior, `legacy-data/clientes_legado.csv` (100 filas sintéticas, `;`, UTF-8) — plan de la [semana 2](../semana-02-plan-de-instalacion-migracion-y-respaldo/entregable-s02-planes.md), §2 |
| Destino (proveedor, versión, región) | PostgreSQL 17 en contenedor, VM de Azure (región: ver [semana 4](../semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md), §5.3) |
| Diferencias resueltas (dueño, versión, SSL…) | Misma imagen `postgres:17-alpine` en desarrollo y en producción (sin diferencia de versión). Dueño de las tablas: `POSTGRES_USER`, el mismo rol en los dos ambientes. Sin SSL dentro de la red `data` (no sale del servidor). Diferencias del servidor ya resueltas al desplegar: límites de CPU para 2 vCPU, `RUN_SEED=false` con datos base siempre creados (#53), owner creado por SQL ([`deploy/OWNER.md`](../../../deploy/OWNER.md)), `ALGORITHM` comentada en el `.env` (v1.0.1 no la lee; se descomenta para volver a v1.0.0). Diferencia encontrada al ejecutar: en producción pgcrypto 1.3 ya está en `public` (la instala `deploy/sql/crear-owner.sql`) y `transformar.sql` la exigía dentro de `migracion`; corregido en [PR #85](https://github.com/RehnieyAl/Rehni-Market/pull/85) |

Registro de la ventana:

| Paso | Hora inicio | Hora fin | Resultado |
|---|---|---|---|
| Intento 1 (18/11/2026), punto de partida | 19:42:20 | 19:42:20 | `users=3`, `owner=1`, huella de los `id` `66cb10be65a40062bee4a1491d71cb99`, sin esquema `migracion` ([`migracion-intento-2026-11-18.txt`](../../evidencias/migracion-intento-2026-11-18.txt)) |
| Intento 1 · opción 1, respaldo previo | 19:42:53 | 19:42:55 | `2026-11-18_19-42`, SHA-256 OK |
| Intento 1 · opción 2, abrir ventana | 19:42:55 | 19:43:06 | `frontend` y `backend` detenidos; CSV copiado al contenedor |
| Intento 1 · opción 3, `carga-staging.sql` | 19:43:06 | 19:43:06 | `COPY 100` |
| Intento 1 · opción 4, `transformar.sql` | 19:43:06 | 19:43:06 | **ERROR**: `pgcrypto ya está instalada fuera del esquema migracion`; la transacción abortó antes de escribir en `users` |
| Intento 1 · reversión | 19:43:24 | 19:43:35 | `backend` y `frontend` reabiertos; `DROP SCHEMA migracion CASCADE`; estado de la migración limpio. **Caída total: 40 s** (19:42:55 → 19:43:35) |
| Intento 1 · estado final | 19:43:35 | 19:43:35 | `users=3`, `owner=1`, misma huella de los `id`, sin esquema `migracion`; 5 servicios `healthy`, sitio 200, API 200; `verificar-redes.sh` 42 pasan, 0 fallan |
| Intento 2 (18/11/2026, `transformar.sql` de #85), punto de partida | 20:10:45 | 20:10:45 | `users=3`, `owner=1`, huella de los `id` `66cb10be65a40062bee4a1491d71cb99`, pgcrypto en `public` ([`migracion-ejecutada-2026-11-18.txt`](../../evidencias/migracion-ejecutada-2026-11-18.txt)) |
| Intento 2 · opción 1, respaldo previo | 20:10:45 | 20:10:47 | `2026-11-18_20-10`, SHA-256 OK |
| Intento 2 · opción 2, abrir ventana | 20:10:47 | 20:10:58 | `frontend` y `backend` detenidos |
| Intento 2 · opción 3, `carga-staging.sql` | 20:10:58 | 20:10:59 | `COPY 100` |
| Intento 2 · opción 4, `transformar.sql` | 20:10:59 | 20:11:15 | `INSERT 0 73` en `users`, 27 rechazos, `COMMIT`; `id_ejecucion` 1 |
| Intento 2 · opción 5, `validar.sql` | 20:11:15 | 20:11:15 | `OK=10 FALLA=0`, CSV sin cambios |
| Intento 2 · opción 7, cerrar ventana | 20:11:15 | 20:11:21 | Reporte de 27 rechazos; aplicación reabierta. **Caída: 34 s** (20:10:47 → 20:11:21) |
| Intento 2 · `rollback.sql` (`id_ejecucion` 1), con la aplicación abierta | 20:11:28 | 20:11:28 | 0 migrados restantes en `users`; 0 preexistentes distintos de la línea base; ejecución `REVERTIDA` |
| Intento 2 · estado final | 20:12:44 | 20:12:44 | `users=3`, `owner=1`, misma huella de los `id`; `usuarios_migrados=73` y 0 de ellas en `users`; `verificar-redes.sh` 42 pasan, 0 fallan; checkout de vuelta en `0c19dff` |

Huellas:

```
# Intento 1 · origen: sha256sum legacy-data/clientes_legado.csv
b29efeac92531725a599418ffe9aa17e1631c47b05ecc9c4f4ce00cf4bd8e990
# Intento 1 · destino: sin cambios (users=3, huella de los id 66cb10be65a40062bee4a1491d71cb99 antes y después)
# Intento 2 · origen, antes y después: sha256sum legacy-data/clientes_legado.csv
b29efeac92531725a599418ffe9aa17e1631c47b05ecc9c4f4ce00cf4bd8e990  (antes)
b29efeac92531725a599418ffe9aa17e1631c47b05ecc9c4f4ce00cf4bd8e990  (después)
# Intento 2 · validar.sql, control 1 y control 9 (docs/evidencias/migracion-ejecutada-2026-11-18.txt)
 1. Conciliación origen = migrados + rechazados | OK | origen=100 migrados=73 rechazados=27
 9. Checksum normalizados = destino             | OK | esperado=b512ccb416d5e0d4305a7f3c13f4226d obtenido=b512ccb416d5e0d4305a7f3c13f4226d
# Intento 2 · destino después del rollback: users=3 owner=1 huella_ids=66cb10be65a40062bee4a1491d71cb99 (igual que al inicio)
```

Prueba de humo después del corte:

```
# Intento 1 · después de la reversión (19:43:35 UTC): sitio 200, /health/database 200 {"Base de datos":"OK"}
# Intento 2 · después de cerrar la ventana (20:11:27 UTC): 5 servicios healthy · sitio 200 · /health/database 200 · /public/products 200
# Prueba completa con la cuenta de comprador: no se corrió dentro de esta ventana; se corrió el 27/11/2026
# tras la reinstalación desde cero (7 pasan, 0 fallan; salida completa en la sección 6.4).
```

¿Fue necesario el rollback? ¿Por qué? Intento 1: sí. `transformar.sql` abortó en su primera verificación (pgcrypto fuera del esquema `migracion`), así que no había datos que revertir con `rollback.sql`: se reabrió la aplicación y se borró el esquema de staging, con el estado final igual al inicial. Intento 2: no hizo falta por fallos (`OK=10 FALLA=0`); `rollback.sql` se ejecutó por decisión del responsable para retirar las 73 cuentas sintéticas de la base de producción, y borró solo las de `migracion.usuarios_migrados`.
