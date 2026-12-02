# Brief — Etapa 2: diseño profesional de RehniMarket Mobile

> Entrada para `taste-mobile-app-skill`. La etapa 1 (paridad funcional con la web del comprador)
> está implementada y verificada por integración; falta la verificación en dispositivo
> ([`docs/pruebas/movil-recorridos.md`](../../docs/pruebas/movil-recorridos.md)). Fecha: 23/11/2026.

## 1. Punto de partida

- **Contrato visual vigente:** [`MOBILE-DESIGN.md`](../MOBILE-DESIGN.md) (schema 2), dirección
  **A · Vitrina iluminada** elegida por el usuario el 20/11/2026. La etapa 2 la refina; no la
  reemplaza sin una decisión explícita del usuario.
- **Plataformas:** Android e iOS (Expo SDK 58, expo-router). Sin web: `expo-secure-store` no
  funciona en navegador.
- **Rol:** solo comprador (`user`). Nada de empresa ni de administración.

## 2. Invariantes (no se pueden perder)

| Área | Capacidades que deben seguir funcionando |
|---|---|
| Inicio | Banners, 4 accesos a catálogos con imagen + "Ver todas", ofertas, destacados, novedades, garantías |
| Catálogo | Búsqueda, filtros (catálogo, precio, disponibilidad, ofertas), orden, carga incremental, ofertas y novedades |
| Producto | Galería por variante, variantes con explicación del botón, IVA, stock, especificaciones, tienda, reseñas, garantías, relacionados, preguntas frecuentes, denuncia con imágenes, compartir, favorito |
| Tienda | Perfil, verificación, reputación, antigüedad, categorías, productos, denuncia |
| Cuenta | Registro con términos legibles, verificación, login con regreso al contexto, recuperación, cambio de contraseña, foto de perfil, datos, direcciones, billetera y movimientos, cierre de sesión |
| Compra | Carrito (cantidades, stock, vaciar), checkout con dirección y saldo, confirmación, pedidos con filtros, cancelación con reembolso, devoluciones, reseñas |
| Sesión | Rechazo de `company`/`admin`, renovación de token, la red caída nunca cierra la sesión, usuario bloqueado con aviso |
| Estados | Carga, vacío, error con Reintentar en cada lista; un error de red nunca se muestra como "vacío" |

**Red de seguridad:** al terminar cada pantalla deben seguir verdes `pnpm typecheck`, `pnpm lint`,
`pnpm test` (76), `pnpm test:integration` (49, con `scripts/qa-movil-backend.sh`) y las
exportaciones Android/iOS. Los servicios de `src/api/` y sus contratos no cambian por diseño.

## 3. Áreas a mejorar y observaciones de partida

| Área | Observación (hecho comprobado) | Pregunta para la etapa 2 |
|---|---|---|
| Inicio | Solo 1 de los 4 catálogos de Inicio tiene imagen en producción (ver [`cargar-imagenes-catalogos.md`](../../docs/runbooks/cargar-imagenes-catalogos.md)); la de Computadoras pesa 4,15 MB | ¿Cómo se ve Inicio con 0-4 imágenes reales? ¿Fondo de imagen opaco o transparente? |
| Navegación | 5 pestañas (Inicio, Explorar, Favoritos, Carrito, Perfil); Pedidos queda a 3 toques (excepción registrada en el contrato) | ¿Pedidos merece acceso más corto tras la primera compra? |
| Catálogo | Grilla densa de 2 columnas, filtros en hoja | Lectura de filtros activos y orden |
| Detalle | La pantalla creció con la paridad: info, IVA, tienda, variantes, stock, descripción, especificaciones, reseñas, garantías, relacionados, preguntas frecuentes y denuncia | Jerarquía y largo del scroll sin esconder funciones |
| Carrito / Checkout | Recibo con saldo "después del pago"; sin costo de envío (la API no lo modela) | Claridad del total y del saldo insuficiente |
| Pedidos | Línea de tiempo, devoluciones por ítem, seguimiento con transportadora y guía | Escaneo rápido del estado |
| Perfil | Pedidos en curso, último pedido, saldo, cuenta | Equilibrio entre resumen y menú |
| Consistencia | Piezas agregadas en la paridad que no están en el inventario del contrato: `InfoList`, preguntas frecuentes, chips de categorías de la tienda, foto de perfil, evidencias de denuncia, hoja de términos | Incorporarlas al inventario de `MOBILE-DESIGN.md` |
| Accesibilidad | Roles y etiquetas puestos en código; **no auditados** con TalkBack/VoiceOver, texto grande ni contraste real en pantalla | Auditoría en dispositivo |
| Android / iOS | `expo prebuild` avisa que `userInterfaceStyle` (Android) y `backgroundColor` (iOS) requieren `expo-system-ui`: hoy no se aplican en nativo, y puede verse un destello claro al abrir | Decidir si se agrega `expo-system-ui` |

## 4. Decisiones pendientes del usuario

1. `android.package` / `ios.bundleIdentifier` (hoy `com.anonymous.RehniMarket` en el prebuild).
2. Fuente: sistema o Inter.
3. `expo-system-ui` para fijar el tema oscuro nativo.
4. Fondo de las imágenes de catálogo (transparente u opaco `#ECEAE6`).
5. Si el cambio de correo debe pedir re-verificación (backend compartido con la web).

## 5. Criterios

- **Para empezar:** recorridos R1-R14 ejecutados al menos en Android, o aceptación explícita del
  usuario de empezar sin ellos (los recorridos se repiten al final de la etapa 2 de todos modos).
- **Para cerrar:** mismas suites en verde, R1-R14 en OK en Android e iOS, `MOBILE-DESIGN.md`
  actualizado con su change log y capturas de cada pantalla en ambos sistemas.
