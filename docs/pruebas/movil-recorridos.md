# Recorridos manuales — RehniMarket Mobile (comprador)

> Complementa la integración automática (`pnpm test:integration`, 49 pruebas, ver
> [`README.md`](README.md) §5), que verifica servicios y reglas contra un backend real pero **no**
> pantallas, navegación, galería del teléfono ni el envío multipart nativo. Esto solo se comprueba
> con la app corriendo en un teléfono o emulador.

Estado al 23/11/2026: **no ejecutado**. En el equipo de desarrollo no hay dispositivo ADB, ni
emulador ni imágenes de sistema en `/opt/android-sdk`, e iOS no se puede compilar en Linux.

## 1. Preparación

| Requisito | Detalle |
|---|---|
| Teléfono Android 10+ (o iPhone con iOS 16+) | Con **Expo Go** para el SDK 58, en la **misma red Wi-Fi** que el equipo |
| Equipo | Docker, `uv`, `pnpm`; puertos 58000 (API) y 8085 (Metro) abiertos en el firewall local |
| iOS | Expo Go en un iPhone sirve desde Linux (Metro). Un build nativo de iOS requiere macOS o EAS Build |

```bash
# 1. IP del equipo en la red Wi-Fi
ip -4 addr show | grep inet

# 2. Backend QA aislado, alcanzable desde el teléfono (BD en tmpfs, correo apagado, datos demo)
QA_PUBLIC_HOST=<IP> bash scripts/qa-movil-backend.sh start

# 3. App apuntando al backend QA. RehniMarket-mobile/.env apunta a PRODUCCIÓN: la variable del
#    shell tiene prioridad, pero confirma en el paso 4 que las peticiones llegan al QA.
cd RehniMarket-mobile
EXPO_PUBLIC_API_URL=http://<IP>:58000 pnpm exec expo start --lan --port 8085 --clear

# 4. Escanear el QR con Expo Go y comprobar que el log del QA recibe las peticiones
tail -f ~/.cache/rehnimarket-qa/backend.log

# Al terminar
bash scripts/qa-movil-backend.sh stop
```

Con un teléfono Android por USB y depuración activada, `adb devices` debe listarlo. Sin abrir la
red: `adb reverse tcp:58000 tcp:58000 && adb reverse tcp:8085 tcp:8085`, backend con el host por
defecto (`127.0.0.1`) y `EXPO_PUBLIC_API_URL=http://127.0.0.1:58000 pnpm exec expo start --localhost
--port 8085 --clear`.

**Datos del backend QA** (solo existen en la BD desechable):

| Cuenta | Correo | Contraseña |
|---|---|---|
| Empresa demo (aprobada) | `technova@rehnimarket.example` | `RehniSeed2026*` |
| Owner (administración) | `owner@qa.example` | `QaOwner#2026` |
| Comprador | El que registres en R1 | La que elijas |

El correo está apagado: los códigos de verificación y de recuperación se leen de la BD QA.

```bash
docker exec rehni-market-postgres-test-1 psql -U rehni_test -d rehnimarket_test -Atc \
  "select c.code from event_codes c join users u on u.id = c.user_id
   where u.email = '<correo>' order by c.created_at desc limit 1"

# Saldo de prueba para R10 (solo BD QA; en producción el saldo lo recarga un admin)
docker exec rehni-market-postgres-test-1 psql -U rehni_test -d rehnimarket_test -c \
  "update wallets set balance = 50000000 where user_id = (select id from users where email = '<correo>')"

# Simular que la empresa despacha y entrega un pedido (R11)
docker exec rehni-market-postgres-test-1 psql -U rehni_test -d rehnimarket_test -c \
  "update orders set status = 'DELIVERED' where id = '<id del pedido>'"
```

## 2. Recorridos

Marcar cada uno con **OK**, **Falla** (abrir issue con pasos y captura) u **Omitido** (motivo).
"Sin salida" significa una pantalla sin Atrás ni acción posible.

| # | Recorrido | Pasos | Resultado esperado | Android | iOS |
|---|---|---|---|---|---|
| R1 | Registro y verificación | Perfil → Crear cuenta; abrir "términos y condiciones"; registrar; ingresar un código erróneo y luego el real | Hoja de términos legible; código erróneo con mensaje; con el real, sesión iniciada o login pedido | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R2 | Inicio de sesión y regreso al contexto | Como invitado, abrir un producto → Agregar al carrito → login | Vuelve al producto y el agregado se reanuda con aviso | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R3 | Rechazo de cuentas que no son `user` | Login con la empresa demo y con el owner | Mensaje de cuenta no permitida; sigue como invitado | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R4 | Recuperación de contraseña | Login → ¿Olvidaste tu contraseña? → código → nueva contraseña; y Mi cuenta → Cambiar contraseña | Entra con la nueva; la anterior se rechaza | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R5 | Inicio y cuatro catálogos | Inicio: banners, 4 accesos (Computadoras, Laptops, Celulares, Tablets), "Ver todas", ofertas, destacados, novedades; tocar un acceso y volver | Abre el catálogo filtrado; Atrás vuelve a Inicio; sin imagen se ve el ícono de la placa | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R6 | Búsqueda y filtros | Buscar un término y uno inexistente; filtrar por precio, disponibilidad, ofertas; ordenar por precio; bajar hasta cargar más | Estado vacío claro; orden por precio coherente con la tarjeta; carga incremental sin repetidos | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R7 | Detalle y variantes | Abrir un producto con variantes; elegir combinación disponible e inválida; ver especificaciones, IVA, tienda, relacionados, preguntas frecuentes | El botón explica por qué no se puede agregar; la galería cambia con la variante | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R8 | Favoritos | Marcar desde el detalle; ver la pestaña; quitar | Contador en Perfil; la pestaña refleja el cambio | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R9 | Carrito | Agregar, cambiar cantidad, superar el stock, quitar, vaciar | Aviso de stock; totales correctos; vaciar pide confirmación | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R10 | Checkout y pedido | Con saldo 0: intentar pagar; recargar saldo QA; elegir o crear dirección; pagar; tocar Pagar dos veces | Saldo insuficiente con acceso a billetera; un solo pedido; confirmación con "Ver mi pedido" | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R11 | Pedidos, cancelación y devolución | Filtrar pedidos; cancelar uno pagado; marcar otro como entregado (SQL QA) y pedir devolución de un ítem | Reembolso visible en la billetera; estado de la devolución en el pedido; no deja pedirla dos veces | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R12 | Reseñas | En el producto entregado: reseñar, eliminar la reseña y reseñar de nuevo | La reseña aparece, se elimina y se puede volver a publicar | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R13 | Foto de perfil y denuncias con imágenes | Mi cuenta → Cambiar foto (galería, recorte) → Guardar; denunciar un producto con 2 imágenes y una tienda sin imágenes; intentar una 6.ª | Foto nueva en Perfil; denuncia enviada; tope de 5 imágenes con mensaje; permiso de galería pedido con el texto de la app | [PENDIENTE: resultado] | [PENDIENTE: resultado] |
| R14 | Sesión y conectividad | Modo avión en Inicio, carrito y checkout; volver a conectar; cerrar y abrir la app; cerrar sesión | Errores con Reintentar, nunca "vacío"; la sesión sobrevive al reinicio y a la falta de red; cerrar sesión vuelve a invitado | [PENDIENTE: resultado] | [PENDIENTE: resultado] |

## 3. Registro de ejecución

| Fecha | Dispositivo y sistema | Versión de la app / commit | Quién ejecutó | Recorridos OK | Fallas (issues) |
|---|---|---|---|---|---|
| [PENDIENTE: fecha] | [PENDIENTE: modelo y versión] | [PENDIENTE: commit] | [PENDIENTE: rol de quien ejecuta] | [PENDIENTE] | [PENDIENTE] |
