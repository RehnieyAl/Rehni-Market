---
# MOBILE-DESIGN.md — fuente de verdad del diseño de RehniMarket Mobile (schema 2).
# Escrito con taste-mobile-app-skill (--redesign). Los tokens viven en este front matter;
# el razonamiento, en la prosa. Los campos marcados (inferred) no fueron confirmados por el
# usuario y pueden corregirse; una nueva ejecución actualiza este archivo y reporta el delta.
version: 2
updated: 2026-11-23
stack: expo
platforms:
  ios: first-class
  android: first-class
  web: none            # expo-secure-store no funciona en navegador
posture: unified-brand
dials:
  expression: 5   # Evolve sobre un 4 existente: la marca vive en el contenido (placa, montos); el chrome sigue nativo
  motion: 4       # un momento de éxito (compra confirmada) y feedback al agregar; nada decorativo
  density: 5      # comercio de tecnología: se comparan precios y specs, pero el detalle respira

visual_identity:
  territory: vitrina de tienda de tecnología iluminada de noche × recibo impreso de caja
  emotional_target: "seguridad tranquila antes de pagar: sé qué compro, a quién y cuánto queda"
  not: bazar de descuentos (badges, contadores, rojo por todas partes); dashboard fintech

references:
  - source: Apple Store (app) (inferred)
    principles:
      - type: imagery
        observation: el producto ocupa la mitad superior del detalle, sin marco ni sombra
        principle: el producto es el sujeto; el chrome se aparta
        application: detalle de producto — la placa iluminada ocupa ~50 % del primer viewport
      - type: hierarchy
        observation: nombre y precio en texto plano bajo la imagen, sin caja; la compra queda a mano
        principle: la decisión de compra vive junto al precio, no al final del scroll
        application: barra de compra fija (cantidad + Agregar) en el detalle
    do_not_copy: la tipografía SF Pro Display gigante, los fondos blancos, el carrusel de colores de Apple
  - source: Mercado Libre (inferred)
    principles:
      - type: content-density
        observation: listados densos de dos columnas con precio, descuento y envío; una línea por dato
        principle: el listado es para comparar, el detalle para decidir
        application: catálogo, colecciones, tienda y búsqueda en grilla densa de 2 columnas
      - type: hierarchy
        observation: el vendedor y su reputación aparecen junto al precio en el detalle
        principle: la confianza en el vendedor es parte de la decisión de precio
        application: fila "Vendido por <tienda> · verificada" inmediatamente bajo el precio
    do_not_copy: el amarillo, la barra de búsqueda amarilla, la densidad de badges de envío y cuotas
  - source: Apple Wallet (inferred)
    principles:
      - type: hierarchy
        observation: el saldo es una sola cifra grande; los movimientos son una lista plana
        principle: un número protagonista con su contexto, todo lo demás atenuado
        application: billetera (saldo en display) y checkout (total vs saldo, "saldo después")
    do_not_copy: las tarjetas apiladas y los gradientes de tarjeta

visual_dna:
  composition: Editorial en Inicio; Hero en producto y billetera; Feed (grilla 2 col) en catálogo/colección/búsqueda/tienda; Focused Task en checkout y auth; List en perfil, pedidos, direcciones, cuenta, explorar; eje leading salvo mensajes únicos
  hierarchy: "nivel 1 por posición y luz (placa) o por tamaño display (un solo monto); nivel 2 por peso 700 en blanco; nivel 3 por color atenuado #A5A9B3; nunca por cajas"
  typography: fuente del sistema; 5 tamaños (12/14/16/20/28); display 28 solo para precio del detalle, total del checkout, saldo de billetera y total de pedido; cifras tabulares en todo monto; sentence case
  imagery: foto de producto del vendedor sobre la placa clara #ECEAE6 con padding y contain; nunca sobre superficie oscura, nunca recortada a cover; logos de tienda en círculo; banners de anuncio a sangre sin texto superpuesto
  color: "fondo #0F1115; vinotinto #8B0D35 pleno solo en la acción principal (un CTA por pantalla); seleccionado = tinte #2A1119 con borde #DB92A9; rojo #E51D48 solo para oferta/descuento y errores de stock; precio en blanco, nunca en rojo; enlaces en #DB92A9"
  surfaces: "lienzo abierto con líneas finas (#2A2F38); grupos con fondo #171A20 sin sombra solo donde agrupan (filas de perfil, recibo); sombra únicamente en sheets y toast"
  shapes: controles 12, placa de imagen 12, miniaturas 8, sheet 16 arriba, chips y badges 999; filas de lista sin radio
  iconography: Ionicons (una familia), outline por defecto y filled solo en estado activo; 20 en contenido, 24 en header; nunca chip de color detrás del ícono
  motion: toast "Agregado al carrito" (entra 200 ms); confirmación de compra (check escala 0.6→1 en 300 ms + haptic success); transición nativa del stack; banner sin autoplay con reduce-motion; nada más anima
  interaction: haptic ligero al agregar al carrito y al elegir variante; success solo al confirmar compra; deshacer no aplica (las acciones de carrito son reversibles en el mismo lugar); confirmación con Alert solo para irreversibles (cancelar pedido, vaciar carrito, cerrar sesión)

composition:
  default_archetype: list
  allowed: [editorial, hero, feed, focused-task, list]
  prohibited: [dashboard, canvas, immersive]
  repetition_limits: "0 tarjetas con sombra en contenido; máx. 2 secciones con la misma gramática por pantalla; 1 botón relleno por pantalla; 1 elemento display por pantalla"

colors:
  # Tema oscuro único por decisión de marca (igual que la web). No hay variante clara.
  background: "#0F1115"
  surface: "#171A20"          # grupos (recibo, filas de perfil), sheets, inputs
  surface-elevated: "#1E222A" # input enfocado, toast
  surface-sunken: "#12151A"   # skeleton
  plate: "#ECEAE6"            # source: la vitrina — luz cálida bajo el producto; única superficie clara
  plate-icon: "#4B5563"       # íconos sobre la placa (favorito)
  border: "#2A2F38"
  border-strong: "#3A414D"
  text: "#F5F5F5"
  text-secondary: "#A5A9B3"
  text-muted: "#767C88"
  primary: "#8B0D35"          # source: vinotinto de marca (web brand-600); acción principal (CTA)
  primary-pressed: "#650A29"
  primary-muted: "#2A1119"    # fondo de chip seleccionado
  link: "#DB92A9"             # web brand-300: texto de marca legible sobre oscuro
  offer: "#E51D48"            # rojo de acción de la web, restringido a oferta/descuento
  offer-muted: "#3A1520"
  success: "#22C55E"
  warning: "#E0A52B"
  danger: "#EF4444"
  info: "#3B82F6"
colors-dark: same-as-colors   # la app es solo oscura (app.json userInterfaceStyle: dark)
type:
  ui-family: system
  display-family: none
  scale:
    caption: { size: 12, line: 16 }
    body:    { size: 14, line: 20 }
    body-lg: { size: 16, line: 22 }
    heading: { size: 20, line: 26 }
    display: { size: 28, line: 34 }
  numerals: tabular (fontVariant tabular-nums) en todo monto y cantidad
  dynamic-type: true          # allowFontScaling activo; maxFontSizeMultiplier 1.3 solo en chrome compacto
spacing: [4, 8, 12, 16, 24, 32, 48]
radius:
  thumb: 8
  control: 12
  plate: 12
  sheet: 16
  pill: 9999
elevation:
  flat: 0
  overlay: pop   # solo sheets y toast
icons:
  family: ionicons (@expo/vector-icons)
  weight: outline; filled = activo
motion:
  durations: { fast: 150, base: 200, slow: 300 }
  reduced-motion: honored
---

# RehniMarket Mobile — dirección de diseño

## App Read

`APP READ: marketplace multitienda para compradores en Colombia que exploran productos (sobre todo tecnología), comparan entre tiendas y pagan con su saldo RehniCoin, en ratos cortos y con una mano; lenguaje de comercio confiable, sobre Expo SDK 58 + expo-router con chrome nativo. platforms: Android first-class · iOS first-class · web none. posture: unified-brand. inferred: audiencia y contexto de uso, referencias.`

Ánimo (del brief): **confiable, claro, de calidad comercial**, y **no** decoración (gradientes, tarjetas redundantes, animaciones gratuitas). Traducción observable:

- *confiable* → cifras tabulares, el total siempre visible antes de pagar, vendedor y verificación junto al precio, etiquetas siempre visibles, color semántico solo para dinero o riesgo.
- *claro* → un solo elemento display por pantalla, un solo botón relleno, jerarquía por posición, peso y color (no por cajas), estados que dicen qué pasó y qué hacer.
- *calidad comercial* → el producto sobre la placa iluminada y con aire, el precio en blanco con peso, sin badges de relleno y con fotos sin recortar.

## Visual territory

`vitrina de tienda de tecnología iluminada de noche × recibo impreso de caja`. La vitrina es lo que el contenido ya es: casi todas las fotos que suben las tiendas son productos sobre fondo blanco. En un tema oscuro esas fotos se vuelven cajas blancas flotando. La vitrina las convierte en la idea central: el producto es lo único iluminado. El recibo es cómo el comprador quiere ver el dinero: montos alineados a la derecha, líneas finas y un total inequívoco. **No** es un bazar de descuentos, porque el rojo pierde significado si está en todas partes. **No** es un dashboard fintech, porque RehniCoin es un medio de pago y no el producto. Objetivo emocional: *seguridad tranquila antes de pagar*.

## Reference principles

**Apple Store.** En el detalle el producto ocupa la mitad superior sin marco, y nombre y precio van en texto plano debajo. Principio: el producto es el sujeto y la decisión de compra vive junto al precio. Aplicación: la placa ocupa ~50 % del primer viewport del detalle y hay una barra de compra fija con cantidad y "Agregar al carrito". No se copian los fondos blancos ni la tipografía display gigante.

**Mercado Libre.** Los listados son densos, en dos columnas, con un dato por línea, y en el detalle el vendedor aparece junto al precio. Principio: el listado sirve para comparar, el detalle para decidir, y la confianza en el vendedor es parte del precio. Aplicación: grilla densa de 2 columnas en catálogo, colección, búsqueda y tienda, y la fila "Vendido por" inmediatamente bajo el precio. No se copian el amarillo, la barra de búsqueda ni la acumulación de badges de envío y cuotas.

**Apple Wallet.** El saldo es una sola cifra grande y los movimientos son una lista plana. Principio: un número protagonista con su contexto. Aplicación: el saldo en display en la billetera, y en el checkout el total en display con "Saldo RehniCoin" y "Saldo después" como consecuencia visible. No se copian las tarjetas apiladas ni los gradientes.

Conflicto resuelto: Mercado Libre empuja hacia badges en las tarjetas y Apple Store hacia tarjetas limpias. **Gana Apple Store en la tarjeta** (un solo badge, solo si es descuento o "Nuevo") y **Mercado Libre en la densidad** (2 columnas, precio + calificación + tienda).

## Visual DNA

### Composition
Inicio es editorial: tres secciones con tres formas distintas (riel de ofertas con un producto líder, grilla de destacados, lista compacta de novedades) para evitar C-AI-01. Producto y billetera son Hero. Los listados son Feed (la repetición es su propósito). Checkout y auth son Focused Task. Perfil, pedidos, direcciones, cuenta y explorar son List. Eje leading en todo, y centrado solo en mensajes únicos (vacío, error, éxito, login requerido).

### Hierarchy
Nivel 1 por posición y luz (la placa) o por el único monto en display. Nivel 2 por peso 700 en `text`. Nivel 3 por color `text-secondary`. Las etiquetas nunca pesan lo que pesan los valores. No se usan cajas para crear jerarquía.

### Typography
Fuente del sistema (Roboto en Android y SF en iOS). Inter (la de la web) se evaluó el 2026-11-23 y no se añade todavía: en Expo Go cada peso exige su propia familia (`Inter_700Bold`), así que habría que tocar los 120 estilos que hoy usan `fontWeight`; con un build de desarrollo, el plugin de `expo-font` puede declarar una sola familia con pesos. Decisión del usuario junto con los identificadores de la app. Cinco tamaños: 12, 14, 16, 20 y 28. El 28 aparece solo en el precio del detalle, el total del checkout, el saldo de la billetera y el total del pedido. Cifras tabulares en todo monto, para que los precios no "bailen" al cambiar de variante o cantidad.

### Imagery
Foto del vendedor sobre la placa `#ECEAE6`, con `contentFit="contain"`, padding interno y radio 12. Nunca `cover` (cortaría el producto) y nunca sobre superficie oscura. Los banners de Inicio son piezas de marketing de las tiendas: van a sangre en su proporción y sin texto superpuesto (el backend no lo envía).

### Surfaces
Lienzo abierto. Los grupos usan fondo `surface` sin borde ni sombra, y solo donde de verdad agrupan (recibo, filas de perfil, dirección elegida). Las sombras se reservan para sheets y toast. Se elimina la combinación borde + relleno + sombra (B5).

### Shapes
Controles 12, placa 12, miniaturas 8, sheet 16 arriba, chips y badges 999. Las filas de lista no llevan radio, porque se separan con líneas finas.

### Iconography
Solo Ionicons. Outline por defecto y filled solo en estado activo (pestaña, favorito). 20 en contenido y 24 en header. Sin chips de color detrás del ícono (B4), y chevron solo en filas que empujan una pantalla.

### Motion
1. Toast "Agregado al carrito · Ver carrito": entra en 200 ms y desaparece a los 4 s.
2. Confirmación de compra: el check escala de 0.6 a 1 en 300 ms, con haptic success.
3. Transiciones nativas del stack.

El banner no rota solo si "reducir movimiento" está activo, y se pausa mientras se toca. Nada más anima.

### Interaction
Haptic `selection` al elegir variante, `impact light` al agregar al carrito y `notification success` solo al confirmar la compra. Los diálogos (`Alert`) quedan para lo irreversible: cancelar pedido, vaciar carrito y cerrar sesión. Los errores de red se muestran en línea con "Reintentar" y conservan lo que ya estaba en pantalla.

## Composition system

- Archetypes en uso: editorial (Inicio), hero (Producto, Billetera, Pedido), feed (Catálogo, Colección, Búsqueda, Tienda, Favoritos), focused-task (Checkout, Login, Registro, Verificar, Recuperar), list (Explorar, Carrito, Pedidos, Perfil, Cuenta, Direcciones).
- Límites: 0 tarjetas con sombra en contenido; máximo 2 secciones con la misma gramática por pantalla; 1 botón relleno por pantalla; 1 display por pantalla.
- Primer viewport de cada pestaña:
  - **Inicio:** ancla = banner o primer producto en oferta · tarea = descubrir · identidad = la placa · siguiente = tocar un producto.
  - **Explorar:** ancla = buscador · tarea = encontrar · identidad = categorías con su producto en la placa · siguiente = escribir o tocar una categoría.
  - **Favoritos:** ancla = primer producto · tarea = retomar · identidad = la placa · siguiente = abrir o agregar.
  - **Carrito:** ancla = el total · tarea = revisar y pagar · identidad = el recibo · siguiente = "Continuar al pago".
  - **Perfil:** ancla = nombre + saldo · tarea = gestionar · identidad = el saldo RehniCoin · siguiente = "Mis pedidos".

## Direction: Vitrina iluminada

**Idea.** El producto es lo único iluminado de la app: las fotos que las tiendas suben sobre fondo blanco descansan en una placa clara cálida, y todo lo demás (precio, tienda, chrome) se queda oscuro y en silencio.

**Hierarchy.** Lo ruidoso es la placa y un solo monto en display. Lo callado son las etiquetas (`text-secondary`), los metadatos (`text-muted`, 12) y el chrome nativo. Los cinco tamaños son los únicos que existen.

**Imagery.** Foto de producto sobre la placa. Banners de tienda a sangre. Logos de tienda en círculo. Nunca stock, ilustraciones, emoji ni gradientes.

## Signature

**Dominante:** la placa iluminada bajo el producto. Va a tamaño héroe en el detalle y en miniatura en tarjetas, carrito, checkout, explorar y novedades. No aparece en el pedido porque la API de pedidos no envía imagen del producto.
**Apoyo 1:** montos tabulares alineados a la derecha con la gramática de recibo (líneas finas y un total en display) en Carrito, Checkout y Pedido.
**Apoyo 2:** la confirmación de compra, el único momento de éxito.
Perfil, Cuenta, Direcciones y Auth no llevan la firma: su dominante es tipográfico o es el input principal.

## Chrome

Nativo. Las pantallas empujadas usan el header nativo del Stack (título, botón Atrás del sistema, fondo `background`, sin sombra) y las pestañas usan las Tabs de expo-router con fondo `surface`. Activo en `text` con ícono filled, inactivo en `text-muted`, y badge del carrito en `primary`. Las raíces de pestaña no tienen header nativo: su título va en el contenido. EXPRESSION 5 < 8, así que el chrome no se pinta a mano.

## Copy voice

Español neutro colombiano, de tú. Los CTA nombran el resultado: "Agregar al carrito", "Continuar al pago", "Pagar $X", "Ver mi pedido". Una acción conserva su nombre en todo el flujo. Sin signos de exclamación en el texto del sistema (se elimina "¡Compra confirmada!", que pasa a "Compra confirmada"). Nunca "Algo salió mal" sin un siguiente paso.

## Deliberately not doing

1. Badges por todas partes: máximo un badge por tarjeta, y solo descuento o "Nuevo" (B10).
2. Secciones idénticas de "título + Ver todos + grilla" repetidas en Inicio (C-AI-01), y filas con ícono + texto + chevron en todo (C-AI-05).
3. Gradientes, brillos o sombras para "parecer premium" (A4): la calidad viene de la placa, el aire y los montos alineados.

## Alternatives considered

**Mostrador nativo** (estante de tienda × ajustes del sistema): se descartó porque mantenía la identidad intercambiable (tell I1). **Catálogo de temporada** (catálogo impreso × empaque): se descartó porque cambiaba la arquitectura y dependía de fotos que las tiendas no siempre suben.

## Nav Read

```
NAV READ
platforms: Android first-class · iOS first-class · web none
tabs (5): Inicio · Explorar · Favoritos · Carrito · Perfil
          (la pestaña "Categorías" se renombra a "Explorar": buscador + categorías + todo el
           catálogo. Cambio de etiqueta declarado; el archivo de ruta sigue siendo (tabs)/categories)
routes:
  (user)/(tabs)/index        tab root   → push product/[id] · offers · new · products · search
  (user)/(tabs)/categories   tab root   → push search · products?catalogId
  (user)/(tabs)/favorites    tab root   → push product/[id]
  (user)/(tabs)/cart         tab root   → push checkout · product/[id]
  (user)/(tabs)/profile      tab root   → push orders · wallet · addresses · account
  (user)/products            push (header nativo "Catálogo"/<categoría>) + sheet filtros
  (user)/offers · new        push (header nativo "Ofertas"/"Novedades")
  (user)/search              push sin header nativo: el campo es el header, con Atrás de 44 pt
  (user)/product/[id]        push (header nativo transparente-oscuro: favorito + compartir)
  (user)/store/[id]          push
  (user)/checkout            push (header "Pagar"); éxito en el mismo lugar, sin Atrás visible
  (user)/orders → orders/[id]  push → push
  (user)/wallet · addresses · account   push
  (auth)/login → register → verify-email · forgot-password → reset-password
            grupo full-screen apilado sobre (user); al terminar se cierra el grupo entero y se
            vuelve a la pantalla de origen (no a Inicio)
entry points: search ← campo de Inicio y de Explorar; checkout ← "Continuar al pago" (Carrito);
              wallet ← "Recargar" (Checkout, Perfil); store ← "Vendido por" (Producto)
sheets: filtros (Catálogo), dirección (Checkout, Direcciones), recarga (Billetera), denuncia
        (Producto), devolución (Pedido), reseña (Producto)
modals: ninguno (Alert solo para confirmaciones irreversibles)
full-screen groups: (auth)
deep links: rehnimarket://product/:id, /store/:id, /orders/:id (cold start → raíz (user) debajo)
android back: pop por defecto en todo; los sheets se cierran con Atrás (onRequestClose); el grupo
              (auth) se cierra completo con el Atrás de su primera pantalla; en el estado de éxito
              del checkout, Atrás vuelve al Carrito (vacío, con "Ver mis pedidos")
max taps to any core screen: 2 (detalle de pedido = Perfil → Mis pedidos → pedido = 3; se acepta
              porque el seguimiento llega también desde la confirmación de compra)
```

### Reglas de continuidad (Flujo B)
- El login nunca reemplaza el destino por Inicio. Al iniciar sesión se cierra el grupo `(auth)` y se vuelve exactamente a la pantalla desde la que se abrió.
- Una acción pendiente de "Agregar al carrito" se reanuda **una sola vez y desde la raíz**. Si el producto tiene variante, o no tiene variantes, se agrega y aparece el toast. Si exige elegir una variante, se abre su detalle. Nunca se duplica la pantalla del producto.
- Toda pantalla privada vista sin sesión (`RequireLoginScreen`) conserva un header con Atrás.

## Screen inventory

### Inicio (tab)
Purpose: descubrir ofertas y productos
Archetype: Editorial
Focal point: banner a sangre o, si no hay banners, el producto líder de Novedades
Hierarchy: logo > campo de búsqueda **fijo al desplazar** > banner > 4 accesos a catálogos (placa 4:3 + nombre + n.º; sin imagen oficial, la foto de un producto disponible del catálogo; sin productos, el ícono de la placa) + "Ver todas" > Novedades (riel: líder ancho + 5, badge "Nuevo") > Ofertas (grilla 2 col, 4) > Destacados de hoy (lista compacta) > garantías (`InfoList`)
Primary action: abrir un producto
Signature: la placa en cada producto
Content strategy: image-first
Surface strategy: lienzo abierto; sin tarjetas con sombra
States: L skeleton por sección con su forma real / E sección se oculta si llega vacía / Err un solo aviso de red con Reintentar si fallan las tres secciones de productos (cada una muestra el suyo si falla sola) / P
Keyboard plan: n/a (el campo navega a Búsqueda)
Permissions: none

### Explorar (tab, antes "Categorías")
Purpose: encontrar un producto por nombre o categoría
Archetype: List
Focal point: campo de búsqueda arriba
Hierarchy: campo de búsqueda > "Todo el catálogo" (fila) > lista de categorías (miniatura en placa + nombre + n.º de productos)
Primary action: buscar
Signature: miniatura en placa por categoría
Content strategy: list-first
Surface strategy: lista con líneas finas
States: L 6 filas skeleton / E "Aún no hay categorías" + "Ver todo el catálogo" / Err Reintentar / P
Keyboard plan: n/a (el campo navega a Búsqueda con foco)
Permissions: none

### Catálogo (products) · Ofertas · Novedades · Tienda
Purpose: comparar productos de un conjunto
Archetype: Feed (grilla 2 col)
Focal point: primera fila de productos; en Tienda, la cabecera de la tienda (logo + nombre + verificada)
Hierarchy: header nativo (título del conjunto) > orden (chips) + Filtros (con contador) > **filtros activos como chips removibles** ("Celulares ×", "$100.000 a $500.000 ×", "Quitar todos") > n.º de resultados > grilla
Primary action: abrir producto; secundaria: Agregar desde la tarjeta
Signature: placa en cada tarjeta
Content strategy: image-first
Surface strategy: lienzo abierto; tarjeta = placa + texto sin contenedor
States: L 6 tarjetas skeleton / E filtrado: "Sin resultados con estos filtros" + "Quitar filtros"; sin datos: "Aún no hay productos" / Err Reintentar conservando lo cargado / P + paginación infinita con pie de carga
Keyboard plan: filtros de precio en el sheet, teclado numérico con Listo
Permissions: none

### Búsqueda
Purpose: encontrar por texto
Archetype: Feed
Focal point: el campo con foco al entrar
Hierarchy: campo > resultados > sugerencia "Ver todo el catálogo"
Primary action: abrir resultado
Signature: placa en resultados
Content strategy: text-first, luego image-first
Surface strategy: lienzo abierto
States: L skeleton / E vacío inicial: "Escribe al menos 2 letras"; sin resultados: "No encontramos «x»" + "Ver catálogo" / Err Reintentar / P
Keyboard plan: autoFocus, returnKeyType search, keyboardDismissMode on-drag
Permissions: none

### Producto
Purpose: decidir la compra de un producto
Archetype: Hero
Focal point: la placa con la galería (~50 % del primer viewport)
Hierarchy: placa > categoría · nombre > precio display (+ precio tachado y -% en `offer`) > IVA > "Vendido por" + verificada > variantes > stock ("N unidades disponibles") > descripción, specs, reseñas > garantías (`InfoList`) > relacionados (riel) > preguntas frecuentes (acordeón en grupo `surface`) > denunciar (hoja con hasta 5 evidencias)
Primary action: Agregar al carrito (barra fija abajo con cantidad)
Signature: placa héroe; cifras tabulares en el precio
Content strategy: object-first
Surface strategy: lienzo abierto; barra fija con línea fina superior
States: L skeleton con la forma real / E "No encontramos este producto" + Volver / Err Reintentar / P; sin stock: barra muestra "Agotado" deshabilitado
Keyboard plan: n/a (reseña en sheet)
Permissions: none

### Favoritos (tab)
Purpose: retomar productos guardados
Archetype: Feed (grilla 2 col)
Focal point: primer favorito
Hierarchy: título + n.º > grilla
Primary action: abrir; quitar con el corazón
Signature: placa
Content strategy: image-first
Surface strategy: lienzo abierto
States: L skeleton / E "Guarda productos con el corazón para verlos aquí" + "Explorar productos" / Err Reintentar / P; invitado: RequireLogin
Keyboard plan: n/a
Permissions: none

### Carrito (tab)
Purpose: revisar qué voy a pagar
Archetype: List
Focal point: el total (barra fija abajo)
Hierarchy: título + "Vaciar" > **grupos por tienda** (ícono de tienda + nombre) > filas (miniatura en placa, nombre, variante, precio unitario, stepper, subtotal) > recibo (subtotal, IVA) + "se divide en N pedidos, uno por tienda" si hay más de una > barra fija: Total + "Continuar al pago"
Primary action: Continuar al pago
Signature: recibo tabular
Content strategy: list-first
Surface strategy: filas separadas por líneas finas; recibo en grupo `surface`
States: L filas skeleton / E "Tu carrito está vacío" + "Explorar productos" / Err **"No pudimos cargar tu carrito" + Reintentar (nunca "vacío")** / P; ítem con problema de stock marcado en `offer`
Keyboard plan: n/a
Permissions: none

### Checkout
Purpose: pagar con RehniCoin
Archetype: Focused Task
Focal point: el total en display
Hierarchy: Total a pagar (display) + "Saldo RehniCoin $X. Después del pago te quedan $Y" > Dirección de entrega (fila con Cambiar) > Productos (n, desplegable) > recibo + aviso de pedidos por tienda **antes de pagar** > botón "Pagar $Total"
Primary action: Pagar $Total
Signature: recibo + consecuencia en vivo del saldo
Content strategy: number-first
Surface strategy: lienzo abierto; grupos `surface` solo para dirección y recibo
States: L skeleton / E carrito vacío → "Tu carrito está vacío" + Explorar / Err carga: Reintentar; pago: Alert con causa y el carrito intacto / P; saldo insuficiente: consecuencia en `offer` + "Recargar" (la vuelta refresca el saldo)
Keyboard plan: n/a (dirección en sheet)
Permissions: none
Notas: se elimina el stepper falso de 4 pasos; se bloquea el doble envío con un ref

### Compra confirmada (estado del Checkout)
Purpose: certeza de que se pagó y qué sigue
Archetype: mensaje único centrado (momento de éxito)
Focal point: check + "Compra confirmada"
Hierarchy: check > título > referencia del pedido > (con varias tiendas, una línea por pedido: tienda, referencia y total) total pagado y saldo restante > "Ver mi pedido" (relleno) > "Seguir comprando" (texto)
Primary action: Ver mi pedido (si hay un solo pedido; si hay varios, "Ver mis pedidos")
Signature: el único momento de éxito (animación + haptic success)
Content strategy: number-first
Surface strategy: lienzo abierto
States: P únicamente
Keyboard plan: n/a
Permissions: none

### Pedidos
Purpose: encontrar un pedido
Archetype: List
Focal point: el pedido más reciente
Hierarchy: filtros de estado (chips) > filas: **lo comprado ("Laptop y 2 más")** + estado (badge) / tienda / referencia y fecha (12, atenuado) + total tabular
Primary action: abrir pedido
Signature: n/a
Content strategy: list-first
Surface strategy: filas con líneas finas, sin tarjetas
States: L filas skeleton / E "Aún no tienes pedidos" + "Explorar productos"; filtrado: "Sin pedidos <estado>" + "Ver todos" / Err Reintentar / P
Keyboard plan: n/a
Permissions: none

### Detalle de pedido
Purpose: saber en qué va mi pedido y qué puedo hacer
Archetype: Hero (estado)
Focal point: estado actual (badge grande + línea de tiempo)
Hierarchy: estado (20, el foco) + fecha y tienda > línea de tiempo > productos (sin placa: la API de pedidos no envía imagen) con "Solicitar devolución" si aplica > entrega y envío > recibo con total (20, no display, para no competir con el estado) > Cancelar pedido (solo pending/paid, texto destructivo)
Primary action: según estado (devolver un ítem entregado; cancelar si pending/paid); ninguna en otros estados
Signature: recibo
Content strategy: object-first
Surface strategy: lienzo abierto; recibo en grupo `surface`
States: L skeleton / E "No encontramos este pedido" + Volver / Err Reintentar / P
Keyboard plan: motivo de devolución en sheet
Permissions: none

### Billetera
Purpose: saber cuánto saldo tengo y recargar
Archetype: Hero
Focal point: saldo en display
Hierarchy: saldo > "Recargar" > movimientos (lista: concepto + fecha / monto ± tabular)
Primary action: Recargar
Signature: n/a (dominante tipográfico)
Content strategy: number-first
Surface strategy: lienzo abierto
States: L skeleton / E "Sin movimientos todavía" / Err Reintentar / P
Keyboard plan: monto en sheet con teclado numérico + Listo
Permissions: none

### Perfil (tab)
Purpose: llegar a mis cosas
Archetype: List
Focal point: nombre (identidad)
Hierarchy: avatar + nombre + correo (sin acción) > grupo "Compras": Mis pedidos, Favoritos, Mis direcciones > grupo "Dinero": RehniCoin (saldo como valor) > grupo "Cuenta": Mi cuenta > Cerrar sesión (destructivo, al final; ya no se repite en Cuenta)
Primary action: Mis pedidos
Signature: n/a
Content strategy: list-first
Surface strategy: grupos `surface` sin sombra; un solo acceso a Cuenta
States: L skeleton del saldo / E n/a / Err saldo "—" con toque para reintentar / P; invitado: RequireLogin
Keyboard plan: n/a
Permissions: none

### Cuenta · Direcciones
Purpose: editar datos personales / gestionar direcciones
Archetype: List (formularios agrupados)
Focal point: el primer grupo
Hierarchy: Cuenta: foto (vista previa antes de guardar) > datos > seguridad (cambiar contraseña) | Direcciones: predeterminada > otras > "Agregar dirección"
Primary action: Guardar cambios / Agregar dirección
Signature: n/a
Content strategy: text-first
Surface strategy: grupos `surface`
States: L skeleton / E Direcciones: "Agrega una dirección para recibir tus compras" + Agregar / Err Reintentar / P
Keyboard plan: returnKeyType next/done, autoComplete por campo, KeyboardAvoiding en el sheet
Permissions: none

### Login · Registro · Verificar correo · Recuperar · Restablecer
Purpose: entrar o recuperar el acceso sin perder lo que hacía
Archetype: Focused Task
Focal point: el primer campo (o el código en Verificar)
Hierarchy: logo pequeño > título > campos > acción > enlace alterno (registro/login)
Primary action: Ingresar / Crear cuenta / Verificar / Enviar código / Cambiar contraseña
Signature: n/a
Content strategy: text-first
Surface strategy: lienzo abierto (sin tarjeta alrededor del formulario)
States: L botón con spinner / E n/a / Err en línea arriba del formulario, conservando lo escrito / P
Keyboard plan: email-address + autoComplete email; password con textContentType; OTP one-time-code; returnKeyType next → done
Permissions: none

### Requiere sesión (RequireLoginScreen)
Purpose: explicar por qué hay que entrar y ofrecer el camino
Archetype: mensaje único centrado
Focal point: título
Hierarchy: ícono > título > mensaje > "Iniciar sesión" (+ "Crear cuenta" como texto)
Primary action: Iniciar sesión
Signature: n/a
Content strategy: text-first
Surface strategy: lienzo abierto; con header nativo + Atrás si es una pantalla empujada
States: P; sin conexión: "Sin conexión" + Reintentar
Keyboard plan: n/a
Permissions: none

### Sameness check
16 entradas y 6 arquetipos (Editorial 1, Hero 3, Feed 4, Focused Task 2+, List 6, mensaje único 2). Ninguno, salvo List, cubre más de la mitad. Feed comparte grilla en Catálogo, Búsqueda y Favoritos, pero el ancla cambia: orden y filtros, el campo con foco, o la grilla sin controles. Tienda tiene una cabecera de tienda propia. Los tres Hero difieren en el ancla: la placa (Producto), una cifra (Billetera) y un estado con línea de tiempo (Pedido).
**composition.allowed confirmado:** editorial, hero, feed, focused-task, list. **prohibited:** dashboard (no hay métrica que lo justifique; Perfil no debe ser un panel de stats), canvas (el comprador no crea contenido largo), immersive (no hay cámara ni reproductor).

## Flow decisions

- **Onboarding:** cero pantallas. Inicio es la primera pantalla y se puede navegar como invitado.
- **Momento del login:** solo cuando la acción lo necesita (agregar al carrito, favorito, pagar, ver pedidos). Al terminar se vuelve al origen y se reanuda la acción pendiente.
- **Permisos:** ninguno. La foto de perfil y las evidencias de denuncia quedan pendientes (expo-image-picker no está instalado).
- **Momento de éxito:** la compra confirmada (check animado de 300 ms + haptic success). En ningún otro lugar.
- **Feedback al agregar al carrito:** toast que no bloquea, encima de la barra de pestañas, con "Ver carrito", más haptic ligero. Reemplaza el `Alert`.

## Visual QA contract

Contra esto se compara la Fase 7:

- Archetype, focal point y signature de cada pantalla, según el inventario.
- La placa aparece en toda foto de producto, y ninguna foto de producto se muestra sobre una superficie oscura.
- 5 tamaños de letra (12/14/16/20/28) y cero literales `fontSize` fuera del tema.
- Un solo display y un solo botón relleno por pantalla.
- `offer` (#E51D48) aparece solo en descuentos, ofertas y problemas de stock. El precio va en `text`.
- Cero `shadows.card` en contenido.
- Toda pantalla empujada tiene Atrás visible, sea header nativo o RequireLogin con header.
- Primer viewport de cada pestaña según §Composition system.
- Nada de esto cambia sin actualizar este archivo primero.

## Rule exceptions

- `Breaking "dark mode variants required" because la marca es solo oscura por decisión del usuario (igual que la web); colors-dark = colors.`
- `Breaking "core screen ≤ 2 taps" (detalle de pedido = 3) because el seguimiento llega también desde la confirmación de compra con "Ver mi pedido", y Pedidos no merece una pestaña sobre Favoritos.`

## Change log

- 2026-11-20: creado con taste-mobile-app-skill (schema 2, --redesign). Dirección elegida: Vitrina iluminada (Evolve).
- 2026-11-20: construcción (Fase 6) y QA (Fase 7). Ajustes al contrato durante el build:
  - Búsqueda sin header nativo: su campo es el header.
  - Pedido sin placa (la API no envía imagen) y con el total en 20, no en display (VQ8).
  - Foco de Perfil = nombre; el saldo va como valor de fila.
  - "Cerrar sesión" queda solo en Perfil.
  - Selección (chips, variantes, dirección) = tinte `primary-muted` + borde `link`; el vinotinto pleno queda solo para el CTA.
  - Foco de inputs en `link` (el vinotinto no contrasta sobre `surface`).
  - Se elimina la línea "Envío" del recibo del checkout: la API no expone costo de envío.
- 2026-11-23: paridad funcional con la web del comprador.
  - Inicio: los chips de categorías pasan a 4 accesos con imagen (placa 4:3, `contain`) y nombre, en el orden `display_order` del backend; "Ver todas" abre Explorar. Sin imagen se muestra el ícono de la placa (no se inventan imágenes).
  - Inicio y detalle: `InfoList` (ícono `link` + título + una línea, sin tarjeta) para las garantías de la web; el detalle suma "Productos relacionados" (riel) y "Preguntas frecuentes" (acordeón en grupo `surface`).
  - Tienda: "En RehniMarket desde" y chips de categorías (borde `border`, no seleccionables) cuando el catálogo de la tienda está completo.
  - Cuenta: botón outline "Cambiar foto" con vista previa antes de guardar. Denuncias: miniaturas 64 de evidencias (máx. 5) con quitar.
  - Registro: el enlace "términos y condiciones" abre una hoja con el texto de la web.
- 2026-11-23: etapa 2 (re-run con taste-mobile-app-skill, modo redesign). El usuario fijó la dirección vigente: sin cartas nuevas, se corrigen problemas comprobados.
  - Diagnóstico (evidencia del código; sin dispositivo): tipografía fuerte (0 literales, 5 tokens: sm 96 usos, xs 53, base 35, xl 24, display 4); superficies fuertes (2 sombras, solo en toast y sheet; 0 gradientes; 0 hex sueltos); composición débil en tres puntos: estado de error de Inicio distinto del contrato, filtros activos invisibles en el catálogo, pedidos identificados por referencia; flujo de compra débil: la división en un pedido por tienda se descubría después de pagar; 17 separadores `·` (E6), varios decorativos; formularios sin autocompletado (C11) aunque el contrato lo pedía.
  - Inicio: buscador fijo al desplazar; orden de la web (Novedades antes que Ofertas) con forma por contenido (Novedades riel, Ofertas grilla, Destacados lista); un solo aviso de red; accesos a catálogos con foto real de un producto cuando falta la imagen oficial.
  - Catálogo: chips de filtros activos removibles. Carrito: grupos por tienda. Checkout: aviso de pedidos por tienda antes de pagar. Compra confirmada: una línea por pedido. Pedidos: fila encabezada por lo comprado.
  - Copy: separadores decorativos reemplazados por frases ("Después del pago te quedan", "N productos publicados, en RehniMarket desde", "(predeterminada)").
  - Formularios: `autoComplete` y `textContentType` en correo, contraseña (actual y nueva), nombre, teléfono y dirección.
  - Nativo: `expo-system-ui` (plugin + `setBackgroundColorAsync`) para que el fondo raíz sea oscuro y Android respete `userInterfaceStyle`; `expo prebuild` lo pedía.
  - Pendiente de dispositivo: QA visual V (VQ1-VQ10 contestadas desde el código), TalkBack/VoiceOver, texto grande, destello al abrir.
