# RehniMarket Mobile

App móvil de RehniMarket, construida con Expo + Expo Router + TypeScript.

## Requisitos

- Node.js
- pnpm
- Expo Go (Android) para pruebas rápidas

## Desarrollo

```bash
pnpm install
pnpm exec expo start --lan --port 8085
```

Escanea el QR con Expo Go en Android.

## Pruebas

```bash
pnpm typecheck && pnpm lint && pnpm test
```

`pnpm test:integration` recorre el flujo del comprador con los servicios de la app contra un
backend **QA local** (crea cuentas, pedidos y denuncias; se niega a correr con otra URL):

```bash
bash ../scripts/qa-movil-backend.sh start     # BD en tmpfs + MinIO desechable + seed, :58000
EXPO_PUBLIC_API_URL=http://127.0.0.1:58000 pnpm test:integration
bash ../scripts/qa-movil-backend.sh stop
```

Recorridos manuales en dispositivo: [`docs/pruebas/movil-recorridos.md`](../docs/pruebas/movil-recorridos.md).

Los `it.failing` marcan fallas conocidas del backend: cuando se corrijan, la prueba se vuelve
roja y hay que quitar `.failing`.

## Estructura

```
src/app/     Rutas (Expo Router)
assets/      Íconos y splash
```
