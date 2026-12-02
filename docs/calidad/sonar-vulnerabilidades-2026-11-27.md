# SonarCloud: vulnerabilidades y Quality Gate (2026-11-27)

Consulta de solo lectura a la API pública de SonarCloud sobre `main` (`a1dfdc8`). No se marcó ni se resolvió
ningún hallazgo. Los 67 falsos positivos de fiabilidad siguen documentados en
[sonar-falsos-positivos-pr106.md](sonar-falsos-positivos-pr106.md), a la espera de que el propietario los revise en
la interfaz.

## Quality Gate: ERROR

| Condición (código nuevo) | Valor | Umbral | Estado |
|---|---|---|---|
| Fiabilidad | E (5) | mejor que A | **ERROR** |
| Seguridad | A (1) | mejor que A | OK |
| Mantenibilidad | A (1) | mejor que A | OK |
| Cobertura | 92,1 % | ≥ 80 % | OK |
| Líneas duplicadas | 0,0 % | ≤ 3 % | OK |
| Security hotspots revisados | 100 % | 100 % | OK |

Solo falla la fiabilidad del código nuevo, por los bugs que el análisis anterior clasificó como falsos positivos.
En el proyecto completo hay 71 bugs (fiabilidad E), 3 vulnerabilidades (seguridad D), 264 code smells y una
cobertura del 86,5 %.

## Las 3 vulnerabilidades

Las tres son de configuración de contenedores; ninguna es de código de la aplicación.

| Regla | Severidad | Archivo | Hallazgo | Situación real | Acción pendiente |
|---|---|---|---|---|---|
| `docker:S6470` | Crítica | `RehniMarket-backend/Dockerfile:13` | `COPY . .` copia recursivamente y podría meter datos sensibles en la imagen | `.dockerignore` excluye `.env`, `.env.*`, `.git`, `backups`, `*.dump`, `*.tar.gz`, `*.sha256`, cachés y cobertura (acción M-11 del plan de mejora). No hay secretos en el contexto | Copiar solo `app/`, `alembic/` y `alembic.ini` en lugar de `.`; si se mantiene, marcarla como revisada con esta justificación [PENDIENTE: decisión del propietario] |
| `docker:S6471` | Menor | `RehniMarket-backend/Dockerfile:1` | La imagen `python` corre como root | Confirmado en producción: `rehni-backend` corre como `root` | Crear un usuario sin privilegios y añadir `USER` antes del `CMD`; probar que `uv run` y los volúmenes sigan funcionando [PENDIENTE: autorización para cambiar código] |
| `docker:S6471` | Menor | `RehniMarket-frontend/Dockerfile:22` | La imagen `caddy` corre como root | Confirmado en producción: `rehni-frontend` corre como `root`. Caddy escucha en 80 y 443, y sus volúmenes de datos y configuración son de root | Ejecutar Caddy como usuario sin privilegios con la capacidad `NET_BIND_SERVICE` y ajustar la propiedad de `caddy_data` y `caddy_config` [PENDIENTE: autorización para cambiar código e infraestructura] |

Mitigaciones que ya existen: el backend solo publica `127.0.0.1:8000`, PostgreSQL y MinIO no tienen puertos hacia
Internet, el NSG de Azure solo admite el puerto 22 desde la IP del administrador y Caddy es el único contenedor
expuesto (80 y 443).

## Consultas usadas

```bash
K=$(grep -oP 'sonar.projectKey=\K.*' sonar-project.properties)
curl -s "https://sonarcloud.io/api/issues/search?componentKeys=$K&types=VULNERABILITY&resolved=false"
curl -s "https://sonarcloud.io/api/qualitygates/project_status?projectKey=$K"
```
