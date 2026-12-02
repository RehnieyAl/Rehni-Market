<div align="center">

<img src="assets/banner.png" alt="RehniMarket" width="100%" height="auto" />

Marketplace web que conecta **empresas vendedoras** con **compradores**: catálogo con variantes, carrito,
compra con la billetera interna **RehniCoin**, pedidos, devoluciones, reseñas y paneles de gestión para
empresas y administración.

**[rehnimarket.duckdns.org](https://rehnimarket.duckdns.org)** · API: [apirehnimarket.duckdns.org](https://apirehnimarket.duckdns.org/health/database)

<br />

[![CI](https://github.com/RehnieyAl/Rehni-Market/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/RehnieyAl/Rehni-Market/actions/workflows/ci.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=RehnieyAl_Rehni-Market&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=RehnieyAl_Rehni-Market)

![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.135-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Azure](https://img.shields.io/badge/Microsoft_Azure-VM-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)

</div>

---

## Tabla de contenido

- [Descripción](#descripción)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Instalación local](#instalación-local)
- [Despliegue en producción](#despliegue-en-producción)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Documentación](#documentación)
- [Plan de implantación](#plan-de-implantación)
- [Alcance académico](#alcance-académico)
- [Autor](#autor)
- [Licencia](#licencia)

---

## Descripción

**RehniMarket** es un marketplace en el que varias empresas publican y venden sus productos, y los
compradores pagan con **RehniCoin**, la moneda interna de la plataforma. Cubre el ciclo de una compra,
desde la búsqueda en el catálogo hasta la entrega, la reseña y una posible devolución, y la parte
financiera: billetera del comprador, recargas, comisiones y liquidaciones a las empresas.

Tres roles trabajan sobre la misma plataforma: el **comprador** explora y compra, la **empresa**
publica y despacha, y la **administración** verifica empresas, mantiene el catálogo global y opera la
billetera. Hay además una única cuenta **owner**, con los permisos de administración y la gestión de
cuentas con privilegios elevados.

Es un proyecto individual del programa **Análisis y Desarrollo de Software (ADSO) del SENA**.

---

## Funcionalidades

| Comprador | Empresa | Administración |
|---|---|---|
| Registro con verificación del correo e inicio de sesión | Registro con NIT, dígito de verificación y certificado en PDF | Panel con estadísticas de la plataforma |
| Catálogo con búsqueda tolerante a errores, filtros, ofertas y novedades | Panel de empresa y perfil público de la tienda | Usuarios y cuentas con privilegios (owner) |
| Detalle de producto con variantes, especificaciones y reseñas | Productos con **variantes** (precio, stock, imágenes y atributos) y descuentos | Verificación de empresas y de sus certificados |
| Favoritos y seguimiento de tiendas | Pedidos recibidos, despacho con transportadora y guía | Catálogo global, atributos y especificaciones |
| Carrito y compra con RehniCoin, con IVA y un pedido por empresa | Devoluciones de sus pedidos | Anuncios del inicio, reportes y moderación |
| Pedidos, cancelación con reembolso y devoluciones por ítem | Cuentas bancarias, finanzas y liquidaciones | Recargas de RehniCoin, devoluciones y liquidaciones |
| Perfil, direcciones y billetera con historial | | Transportadoras, bancos y contacto institucional (owner) |

---

## Tecnologías

| Categoría | Tecnologías |
|---|---|
| Frontend | React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 7, Axios; pnpm |
| Backend | Python 3.13, FastAPI 0.135, Uvicorn, SQLAlchemy 2, Alembic, Pydantic 2; uv |
| Base de datos y archivos | PostgreSQL 17 con PgBouncer; MinIO para imágenes y certificados |
| Infraestructura | Docker Compose (un solo archivo para desarrollo y producción) y Caddy (sitio web, proxy de la API y HTTPS) |
| Alojamiento | Máquina virtual Ubuntu Server 24.04 en Microsoft Azure; dominios en DuckDNS |
| Seguridad | JWT con PyJWT y refresh tokens, contraseñas con bcrypt, permisos por rol validados contra la base, límite de peticiones por IP, CORS y HTTPS con Let's Encrypt |
| Pruebas | Pytest, Vitest, k6 y prueba de humo por HTTP |
| Calidad | GitHub Actions, SonarCloud, Ruff, ESLint, pip-audit, pnpm audit y Dependabot |
| Control de versiones | Git y GitHub |

Las versiones salen de `RehniMarket-backend/pyproject.toml`, `RehniMarket-frontend/package.json` y
`docker-compose.yml`.

---

## Arquitectura

```mermaid
flowchart LR
    U[Navegador] -- HTTPS 443 --> C
    subgraph VM["VM Ubuntu 24.04 en Azure · Docker Compose"]
        C["Caddy<br/>sitio React + proxy de la API"] --> B["Backend FastAPI<br/>API REST"]
        B --> P[PgBouncer] --> D[(PostgreSQL 17)]
        B --> M[(MinIO<br/>imágenes)]
    end
    B -. correo transaccional .-> S[Servidor SMTP]
```

Caddy sirve la web compilada en `rehnimarket.duckdns.org` y reenvía `apirehnimarket.duckdns.org` al
backend. PostgreSQL, PgBouncer y MinIO no se publican hacia Internet: solo el backend llega a ellos por
la red interna de Docker. El backend aplica las migraciones de Alembic al arrancar.

---

## Estructura del repositorio

```text
Rehni-Market/
├── RehniMarket-backend/        # API REST (FastAPI)
│   ├── app/                    # routers, services, repository, models, schemas, middleware, utils
│   ├── alembic/                # migraciones
│   └── tests/                  # pruebas con pytest
├── RehniMarket-frontend/       # web (React + Vite)
│   └── src/                    # api, features, pages, routers, shared
├── RehniMarket-mobile/         # app móvil (Expo), fuera del alcance de la entrega académica
├── caddy/Caddyfile             # sitio, proxy y HTTPS (el mismo en todos los ambientes)
├── deploy/                     # plantilla del .env de producción, checklist de Azure y SQL de roles y owner
├── scripts/                    # respaldo, restauración, despliegue, prueba de humo, datos iniciales y migración
├── tests/load/                 # escenarios de carga con k6
├── docs/                       # documentación, manuales, API y plan de implantación
├── .github/workflows/          # ci.yml y sonarqube.yml
└── docker-compose.yml          # compose único: desarrollo, pruebas y producción
```

---

## Instalación local

Requisitos: Docker Engine con Compose 2.24 o superior. Para trabajar fuera de Docker: Python 3.13 con
[uv](https://docs.astral.sh/uv/) y Node.js con [pnpm](https://pnpm.io/).

```bash
# 1. Clonar
git clone https://github.com/RehnieyAl/Rehni-Market.git
cd Rehni-Market

# 2. Variables de entorno: una sola plantilla con valores de desarrollo
cp .env.example .env

# 3. Levantar los cinco servicios; el backend aplica las migraciones al arrancar
docker compose up -d --build --wait
docker compose ps                       # cinco servicios healthy

# 4. Datos iniciales: roles, catálogo y transportadoras
bash scripts/datos-base.sh

# 5. Owner único (menú interactivo: 1 roles, 2 owner, 3 verificación)
bash scripts/database/inicializar.sh
```

| Servicio | Dirección |
|---|---|
| Web | <https://localhost> |
| API (por Caddy) | <https://api.localhost> |
| Documentación interactiva de la API (`DOCS_ENABLED=true`) | <https://api.localhost/docs> |
| PostgreSQL (solo en 127.0.0.1) | `localhost:5433` |

Con `localhost`, Caddy firma los certificados con su CA local; para que el navegador no avise, hay que
confiar en esa raíz una vez ([`caddy/readme.md`](caddy/readme.md)). El `.env` nunca se sube a Git, y lo
que empieza por `VITE_` termina dentro del JavaScript de la web: ahí no va ningún secreto.

Para el desarrollo con recarga automática: `docker compose watch`, o `pnpm dev` en
`RehniMarket-frontend` (http://localhost:5173). Para detener los servicios sin borrar datos:
`docker compose down`.

---

## Despliegue en producción

RehniMarket corre en una VM Ubuntu Server 24.04 de Microsoft Azure con el mismo `docker-compose.yml`
y un `.env` de producción creado desde [`deploy/env.prod.example`](deploy/env.prod.example). Caddy
obtiene los certificados de Let's Encrypt para los dos dominios de DuckDNS.

- **Administración:** una sola cuenta, por SSH solo con llave.
- **Despliegue:** manual en la VM: respaldo previo, cambio de commit, compilación,
  `docker compose up -d --wait`, salud y prueba de humo.
- **Respaldo y restauración:** manuales, con `scripts/respaldar.sh` y `scripts/restore_rehnimarket.sh`;
  cada respaldo queda en una carpeta con manifiesto y sumas SHA-256.
- **Red:** solo 80 y 443 abiertos al público y el puerto 22 restringido en el grupo de seguridad de Azure.

Procedimientos completos: [instalación y despliegue](docs/implantacion/semana-04-despliegue-local-y-nube/entregable-s04-procedimiento-despliegue.md),
[seguridad y respaldo](docs/implantacion/semana-06-seguridad-usuarios-y-permisos/entregable-s06-seguridad-y-respaldo.md)
y [CI y despliegue](docs/implantacion/semana-07-cicd-de-despliegue-y-monitoreo/entregable-s07-pipeline-y-monitoreo.md).

---

## Pruebas y calidad

```bash
# Backend: pytest contra un PostgreSQL desechable (perfil "test")
docker compose --profile test up -d --wait postgres-test
cd RehniMarket-backend && uv sync --group dev
uv run ruff check .
RUN_SEED=false TEST_DATABASE_URL=postgresql://rehni_test:rehni_test@127.0.0.1:55433/rehnimarket_test \
  uv run pytest --cov            # cobertura mínima configurada: 64 %

# Frontend
cd RehniMarket-frontend && pnpm install --frozen-lockfile
pnpm lint:ci && pnpm typecheck
pnpm test:coverage               # cobertura mínima configurada: 91 % de líneas

# Prueba de humo por HTTP (pide una cuenta de prueba ya verificada) y carga con k6
read -rs SMOKE_PASSWORD; export SMOKE_PASSWORD
SMOKE_EMAIL=<correo-verificado> BASE_URL=https://apirehnimarket.duckdns.org bash scripts/smoke-test.sh
k6 run -e K6_BASE_URL=http://127.0.0.1:8000 tests/load/01-smoke.js
```

En cada push a `main` o `develop` y en cada pull request, GitHub Actions ejecuta
[`ci.yml`](.github/workflows/ci.yml) (backend, frontend, auditoría de dependencias y, en los PR,
revisión de dependencias nuevas) y [`sonarqube.yml`](.github/workflows/sonarqube.yml) (análisis de
SonarCloud). Guía completa de pruebas: [`docs/pruebas/README.md`](docs/pruebas/README.md).

---

## Documentación

| Documento | Ubicación |
|---|---|
| Índice general | [`docs/README.md`](docs/README.md) |
| Requisitos (SRS) | [`docs/requisitos/requisitos.md`](docs/requisitos/requisitos.md) |
| Manual técnico y diccionario de datos | [`docs/Manuales/`](docs/Manuales/) |
| Manual de usuario | [`docs/Manuales/Manual de usuario.docx`](docs/Manuales/Manual%20de%20usuario.docx) |
| Diagramas (arquitectura, casos de uso, clases, modelo relacional, secuencias) | [`docs/Manuales/diagramas/`](docs/Manuales/diagramas/) |
| API (OpenAPI, importable en Postman) | [`docs/api/README.md`](docs/api/README.md) |
| Plan de implantación y entregables | [`docs/implantacion/README.md`](docs/implantacion/README.md) |
| Evidencias de producción | [`docs/evidencias/`](docs/evidencias/) y [`docs/implantacion/evidencias/`](docs/implantacion/evidencias/) |

---

## Plan de implantación

Índice y estado de los entregables: [`docs/implantacion/README.md`](docs/implantacion/README.md).
Plan en la plantilla del SENA: [Word](docs/implantacion/plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.docx) ·
[PDF](docs/implantacion/plan-de-implantacion-sena/Plan%20de%20Implantacion%20RehniMarket.pdf).

| Semana | Entregable |
|---|---|
| 01 | [Plataforma tecnológica y hardware](docs/implantacion/semana-01-plataforma-tecnologica-y-hardware/) |
| 02 | [Instalación, migración y respaldo](docs/implantacion/semana-02-plan-de-instalacion-migracion-y-respaldo/) |
| 03 | [Hosting, dominio y transferencia](docs/implantacion/semana-03-hosting-dominio-y-transferencia/) |
| 04 | [Despliegue local y en la nube](docs/implantacion/semana-04-despliegue-local-y-nube/) |
| 05 | [Configuración y pruebas en servidor](docs/implantacion/semana-05-configuracion-y-pruebas-en-servidor/) |
| 06 | [Seguridad, usuarios y permisos](docs/implantacion/semana-06-seguridad-usuarios-y-permisos/) |
| 07 | [CI/CD y monitoreo](docs/implantacion/semana-07-cicd-de-despliegue-y-monitoreo/) |
| 08 | [Mantenimiento, soporte y capacitación](docs/implantacion/semana-08-mantenimiento-soporte-y-capacitacion/) |
| 09 | [Aceptación y entrega formal](docs/implantacion/semana-09-aceptacion-y-entrega-formal/) |

---

## Alcance académico

La entrega académica y la sustentación corresponden a **RehniMarket Web**: frontend, backend, base de
datos e infraestructura de despliegue. La aplicación móvil (`RehniMarket-mobile/`) está en el
repositorio como trabajo en curso: no forma parte de la implantación ni de la sustentación, y no está
publicada.

---

## Autor

**Yeinher José Algarín Cardozo** — aprendiz ADSO del SENA, ficha 3171618 — [@RehnieyAl](https://github.com/RehnieyAl)

Proyecto desarrollado de forma individual.

---

## Licencia

El repositorio no incluye un archivo de licencia.
