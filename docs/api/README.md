# Documentación de la API

| Recurso | Dónde |
|---|---|
| Especificación OpenAPI 3.1 (153 rutas, 178 operaciones, API 2.6.0) | [`openapi.json`](openapi.json), exportada el 2026-11-27 desde `app.main:app` (rama `develop`) |
| Swagger UI interactivo | Solo en local: `https://api.localhost/docs` (o `https://api.rehnimarket/docs`) con `DOCS_ENABLED=true` en el `.env` de desarrollo |
| Colección para Postman o Insomnia | Importar `openapi.json` (Postman: *Import → File*; genera una carpeta por etiqueta) |
| Descripción de cada endpoint y errores | Manual Técnico (`docs/Manuales/Manual Tecnico.pdf`) |

En producción (Azure) `/docs`, `/redoc` y `/openapi.json` están **apagados** (`DOCS_ENABLED=false`): la API
pública no expone su esquema. Para consultarla se usa este archivo o Swagger en el entorno local.

## Consultar Swagger en local

```bash
grep -q '^DOCS_ENABLED=true' .env || echo 'Pon DOCS_ENABLED=true en el .env de desarrollo'
docker compose up -d --wait
xdg-open https://api.localhost/docs        # o el API_ADDRESS del .env local
```

Para los endpoints protegidos: iniciar sesión con `POST /auth/login-user` y usar el botón *Authorize* con el token.

## Regenerar `openapi.json`

Después de cambiar rutas o esquemas, desde `RehniMarket-backend/`, con las variables mínimas de `app/Config.py`
definidas (por ejemplo, cargando `.env.example`):

```bash
set -a; . ../.env.example; set +a
uv run python -c "import json; from app.main import app; json.dump(app.openapi(), open('../docs/api/openapi.json','w'), ensure_ascii=False, indent=2)"
```
