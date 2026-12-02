# Capturas de pantalla

Generado por `docs/Manuales/scripts/generar_manuales.py`: no editar a mano.

Estado: 76 de 105 capturas insertadas; 29 pendientes.

Cómo se agrega una captura: guardar el PNG en la carpeta indicada con el nombre de la columna «Archivo» y volver a ejecutar el generador, que la inserta en lugar del recuadro amarillo. **No pegar capturas directamente en el .docx**: el generador vuelve a crear los documentos y esas imágenes se perderían.

Formato: PNG, ventana del navegador a 1366 × 768 o más, sin datos personales reales (ni pestañas del navegador ni barra de tareas). Resaltar con un recuadro o una flecha roja lo que indica la columna «Qué resaltar».

## Datos de prueba que deben estar cargados

Todo se toma en el entorno local (https://rehnimarket) con el stack levantado y `RUN_SEED=true` la primera vez.

| Dato | Cómo se carga |
|---|---|
| Cuenta propietario | El seed la crea con `USER_NAME_OWNER`, `OWNER_DEFAULT` y `OWNER_PASSWORD_DEFAULT` de `RehniMarket-backend/.env`. |
| 5 empresas con productos y variantes (TechNova, GameZone, UrbanStyle, KawaiiWorld, AudioMax) | El seed las crea con el correo `<empresa>@rehnimarket.test` y la contraseña `SEED_COMPANY_PASSWORD` de `RehniMarket-backend/app/utils/seed.py`. Quedan **pendientes**: con el propietario, en Empresas, aprobar TechNova, UrbanStyle y AudioMax; marcar GameZone como «Certificado inválido» (para las figuras del certificado no válido) y dejar KawaiiWorld pendiente. |
| 4 transportadoras (Servientrega, Coordinadora, Interrapidísimo, Envía) | Las crea el seed. |
| Cuenta administrador | Registrar un comprador (por ejemplo, admin@rehnimarket.test) y, con el propietario, cambiarle el rol a Administrador en Usuarios. |
| Comprador con saldo, dirección y favoritos | Registrarse en /register-user (por ejemplo, comprador@rehnimarket.test), verificar el correo, agregar dos direcciones y tres favoritos. Con el administrador, recargar 2.000.000 RC en RehniCoin y corregir una de las recargas. |
| Pedidos en todos los estados | Con el comprador, comprar productos de TechNova en varias compras (una con productos de dos empresas). Con TechNova: dejar uno en Pendiente/Pagado, avanzar otro a En preparación, otro a Enviado (transportadora y guía) y dos a Entregado. Con el comprador, cancelar un pedido pagado. |
| Devoluciones | Con el comprador, solicitar la devolución de un producto de cada pedido entregado. Con TechNova: aprobar una y dejar otra En revisión (y rechazar una tercera, si hay). |
| Reseñas y reportes | Con el comprador, reseñar un producto entregado y reportar un producto y una empresa con una imagen de evidencia. Con el administrador, dejar un reporte En revisión y resolver otro. |
| Liquidaciones | Con TechNova, registrar una cuenta bancaria predeterminada en Finanzas. Con el propietario, generar la liquidación del mes de las entregas y marcar otra como pagada (puede requerir pedidos entregados en dos meses distintos). |
| Anuncios | Con el administrador, crear al menos tres anuncios de tipos distintos (Producto específico, Categoría y Black Friday), uno de ellos con imagen móvil. |
| Ofertas | Con TechNova, configurar un descuento vigente en dos productos. |

## Manual del Comprador

### Visitante (plataforma web)

Cuenta: Visitante (sin iniciar sesión)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.1 Página de inicio | `fig-5-1-pagina-de-inicio.png` | / | Menú superior, anuncios del carrusel, categorías, “Ofertas especiales”, “Novedades” y la sección “¿Tienes una empresa?” | Menú superior (recuadro rojo) |
| [x] | 5.2 Opción para registrarse | `fig-5-2-opcion-para-registrarse.png` | / | Menú superior completo | Botón “Registrarse” (flecha roja) |
| [x] | 5.3 Registro de comprador | `fig-5-3-registro-de-comprador.png` | /register-user (formulario “Crear una cuenta”) | Campos diligenciados y un mensaje de validación en vivo visible bajo “Teléfono” | Mensaje de validación y botón “Crear cuenta” |
| [x] | 5.4 Verificación del correo | `fig-5-4-verificacion-del-correo.png` | /verify-email (página “Verifica tu correo”) | Código digitado y contador de reenvío | Casillas del código y botón “Verificar correo” |
| [x] | 5.5 Inicio de sesión | `fig-5-5-inicio-de-sesion.png` | /login (página “Bienvenido de nuevo”) | Correo y contraseña diligenciados | Botón “Iniciar sesión” e icono del ojo |
| [x] | 5.7 Solicitud de recuperación | `fig-5-7-solicitud-de-recuperacion.png` | /forgot-password (página “¿Olvidaste tu contraseña?”) | Correo digitado | Botón “Enviar código” |
| [ ] | — Nueva contraseña | `fig-0-nueva-contrasena.png` | /reset-password (página “Nueva contraseña”) | Código y nueva contraseña diligenciados | Botón “Guardar nueva contraseña” |
| [x] | 7.2 Búsqueda de productos | `fig-7-2-busqueda-de-productos.png` | / (barra de búsqueda) | Sugerencias desplegadas para un texto como “teclado” | Barra de búsqueda y sugerencias |
| [x] | 7.3 Filtros del catálogo | `fig-7-3-filtros-del-catalogo.png` | /products | Filtros aplicados y resultados | Panel de filtros |
| [x] | 7.4 Detalle del producto | `fig-7-4-detalle-del-producto.png` | /products/:id | Producto con variantes y stock | Selector de variantes y stock |
| [x] | 7.5 Perfil de la empresa | `fig-7-5-perfil-de-la-empresa.png` | /company/:companyId | Perfil público con productos y calificación | Calificación y botón “Reportar empresa” |
| [ ] | — Ofertas | `fig-0-ofertas.png` | /offers | Productos con descuento y el precio rebajado | Precio con descuento de una tarjeta |
| [x] | 7.6 Novedades | `fig-7-7-novedades.png` | /new | Productos más recientes | Título de la página |
| [x] | 9.1 Mensaje del servidor | `fig-9-1-mensaje-del-servidor.png` | /login | Alerta “Correo o contraseña incorrecta.” después de un intento fallido | Alerta (recuadro rojo) |
| [x] | 9.2 Validación en vivo | `fig-9-2-validacion-en-vivo.png` | /register-user | Mensaje “El número de teléfono debe tener exactamente 10 dígitos.” bajo el campo | Mensaje bajo el campo |
| [ ] | — Sesión expirada | `fig-0-sesion-expirada.png` | /login | Aviso “Tu sesión ha expirado. Inicia sesión nuevamente.” | Aviso |
| [x] | 9.3 Estado vacío | `fig-9-4-estado-vacio.png` | /cart | Mensaje “Tu carrito está vacío” | Mensaje del estado vacío |

### Comprador (plataforma web)

Cuenta: Comprador — cuenta de prueba registrada en /register-user (ej. comprador@rehnimarket.test)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.6 Menú de la cuenta | `fig-5-6-menu-de-la-cuenta.png` | / (sesión iniciada) | Menú de la cuenta desplegado con nombre, correo y rol | Menú desplegado (recuadro rojo) |
| [x] | 5.8 Cierre de sesión | `fig-5-9-cierre-de-sesion.png` | /user/dashboard (menú lateral) | Menú lateral completo del panel | Opción “Cerrar sesión” al final del menú |
| [x] | 6.2 Elementos de la interfaz | `fig-6-2-elementos-de-la-interfaz.png` | /user/dashboard | Panel con el menú lateral, la barra superior, el contenido y una alerta de éxito visible | Menú lateral, barra superior y alerta (recuadros rojos) |
| [x] | 6.3 Menú de la tienda | `fig-6-3-menu-de-la-tienda.png` | / | Menú superior con todas sus opciones visibles, incluidas “Ofertas” y “Novedades” | Opciones del menú y los iconos de búsqueda, favoritos y carrito |
| [x] | 6.4 Menú del panel del comprador | `fig-6-4-menu-del-panel-del-comprador.png` | /user/dashboard | Menú lateral expandido con todas las opciones | Opciones del menú lateral |
| [x] | 7.1 Panel Inicio del comprador | `fig-7-1-panel-inicio-del-comprador.png` | /user/dashboard | Saldo, pedidos pendientes, favoritos, último pedido y recomendados con datos | Indicadores superiores |
| [x] | 7.7 Agregar al carrito | `fig-7-8-agregar-al-carrito.png` | /products/:id | Variante y cantidad seleccionadas | Botones “Agregar al carrito” y “Comprar ahora” |
| [x] | 7.8 Carrito de compras | `fig-7-9-carrito-de-compras.png` | /cart | Productos y resumen | Botón “Ir a pagar” |
| [ ] | — Dirección de envío | `fig-0-direccion-de-envio.png` | /checkout (ventana “Dirección de entrega”) | Direcciones registradas y una seleccionada | Botón “Continuar” |
| [ ] | — Resumen de la compra | `fig-0-resumen-de-la-compra.png` | /checkout | Resumen con subtotal, IVA, total y saldo | Botón “Confirmar compra” |
| [ ] | — Compra confirmada | `fig-0-compra-confirmada.png` | /checkout | Mensaje “¡Tu compra fue confirmada!” | Mensaje de confirmación |
| [x] | 7.9 Lista de pedidos | `fig-7-13-lista-de-pedidos.png` | /user/dashboard?tab=orders | Lista de pedidos con estados distintos | Botón “Ver detalle” |
| [ ] | — Detalle del pedido | `fig-0-detalle-del-pedido.png` | /user/dashboard?tab=orders (ventana del pedido) | Línea de estados y productos | Línea de estados |
| [ ] | — Seguimiento del envío | `fig-0-seguimiento-del-envio.png` | /user/dashboard?tab=orders (pedido “Enviado”) | Transportadora y número de guía | Botón “Consultar seguimiento” |
| [ ] | — Cancelación del pedido | `fig-0-cancelacion-del-pedido.png` | /user/dashboard?tab=orders (pedido “Pagado”) | Confirmación de cancelación abierta | Botón “Cancelar pedido” |
| [ ] | — Solicitud de devolución | `fig-0-solicitud-de-devolucion.png` | /user/dashboard?tab=orders (pedido “Entregado”) | Formulario “Solicitar devolución” con el motivo | Campo del motivo y botón “Enviar solicitud” |
| [x] | 7.10 Billetera RehniCoin | `fig-7-18-billetera-rehnicoin.png` | /user/dashboard?tab=wallet | Saldo y movimientos de varios tipos | Saldo disponible |
| [ ] | — Solicitud de recarga | `fig-0-solicitud-de-recarga.png` | /user/dashboard?tab=wallet (ventana “Recargar RehniCoins”) | Una cantidad seleccionada | Botón “Confirmar solicitud” |
| [x] | 7.11 Direcciones | `fig-7-20-direcciones.png` | /user/dashboard?tab=addresses | Formulario de dirección diligenciado | Botón “Guardar dirección” |
| [x] | 7.12 Favoritos | `fig-7-21-favoritos.png` | /user/dashboard?tab=favorites | Productos guardados | Botón “Quitar de favoritos” |
| [x] | 7.13 Configuración de cuenta | `fig-7-22-configuracion-de-cuenta.png` | /user/dashboard?tab=profile | Secciones “Perfil”, “Cuenta” y “Seguridad” | Botones “Editar perfil”, “Editar correo” y “Cambiar contraseña” |
| [ ] | — Reseña del producto | `fig-0-resena-del-producto.png` | /products/:id (sección “Opiniones de compradores”) | Formulario de reseña con la calificación | Estrellas y botón “Enviar reseña” |
| [x] | 7.14 Reporte de producto | `fig-7-24-reporte-de-producto.png` | /products/:id (ventana de reporte) | Motivo y una evidencia cargada | Botón “Enviar reporte” |

Carpeta: `docs/Manuales/capturas/comprador/`

## Manual de Empresa

### Visitante (plataforma web)

Cuenta: Visitante (sin iniciar sesión)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.1 Página de inicio | `fig-5-1-pagina-de-inicio.png` | / | Menú superior, anuncios del carrusel, categorías, “Ofertas especiales”, “Novedades” y la sección “¿Tienes una empresa?” | Menú superior (recuadro rojo) |
| [x] | 5.2 Acceso al registro de empresa | `fig-5-5-acceso-al-registro-de-empresa.png` | / (sección “¿Tienes una empresa?”) | Sección visible con su botón | Botón “Registrar mi empresa” |
| [x] | 5.3 Registro de empresa | `fig-5-6-registro-de-empresa.png` | /register-company (formulario “Registrar empresa”) | Datos diligenciados, NIT con su DV y el PDF adjunto | Campos “NIT” y “DV”, y el certificado adjunto |
| [x] | 5.5 Inicio de sesión | `fig-5-5-inicio-de-sesion.png` | /login (página “Bienvenido de nuevo”) | Correo y contraseña diligenciados | Botón “Iniciar sesión” e icono del ojo |
| [x] | 5.7 Solicitud de recuperación | `fig-5-7-solicitud-de-recuperacion.png` | /forgot-password (página “¿Olvidaste tu contraseña?”) | Correo digitado | Botón “Enviar código” |
| [ ] | — Nueva contraseña | `fig-0-nueva-contrasena.png` | /reset-password (página “Nueva contraseña”) | Código y nueva contraseña diligenciados | Botón “Guardar nueva contraseña” |
| [x] | 9.1 Mensaje del servidor | `fig-9-1-mensaje-del-servidor.png` | /login | Alerta “Correo o contraseña incorrecta.” después de un intento fallido | Alerta (recuadro rojo) |
| [x] | 9.2 Validación en vivo | `fig-9-2-validacion-en-vivo.png` | /register-user | Mensaje “El número de teléfono debe tener exactamente 10 dígitos.” bajo el campo | Mensaje bajo el campo |
| [ ] | — Sesión expirada | `fig-0-sesion-expirada.png` | /login | Aviso “Tu sesión ha expirado. Inicia sesión nuevamente.” | Aviso |
| [x] | 9.3 Estado vacío | `fig-9-4-estado-vacio.png` | /cart | Mensaje “Tu carrito está vacío” | Mensaje del estado vacío |

### Comprador (plataforma web)

Cuenta: Comprador — cuenta de prueba registrada en /register-user (ej. comprador@rehnimarket.test)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.6 Menú de la cuenta | `fig-5-6-menu-de-la-cuenta.png` | / (sesión iniciada) | Menú de la cuenta desplegado con nombre, correo y rol | Menú desplegado (recuadro rojo) |
| [x] | 5.8 Cierre de sesión | `fig-5-9-cierre-de-sesion.png` | /user/dashboard (menú lateral) | Menú lateral completo del panel | Opción “Cerrar sesión” al final del menú |
| [x] | 6.2 Elementos de la interfaz | `fig-6-2-elementos-de-la-interfaz.png` | /user/dashboard | Panel con el menú lateral, la barra superior, el contenido y una alerta de éxito visible | Menú lateral, barra superior y alerta (recuadros rojos) |
| [x] | 6.3 Menú de la tienda | `fig-6-3-menu-de-la-tienda.png` | / | Menú superior con todas sus opciones visibles, incluidas “Ofertas” y “Novedades” | Opciones del menú y los iconos de búsqueda, favoritos y carrito |

### Empresa (plataforma web)

Cuenta: Empresa — TechNova, technova@rehnimarket.test (seed, certificado aprobado)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 6.4 Menú del panel de empresa | `fig-6-4-menu-del-panel-de-empresa.png` | /company/dashboard | Menú lateral expandido con todas las opciones | Opciones del menú lateral |
| [x] | 7.1 Panel Inicio de la empresa | `fig-7-1-panel-inicio-de-la-empresa.png` | /company/dashboard | Etiqueta “Empresa verificada”, indicadores y productos recientes | Etiqueta de verificación e indicadores |
| [x] | 7.2 Nuevo producto | `fig-7-2-nuevo-producto.png` | /company/dashboard?tab=products (formulario “Crear nuevo producto”) | Datos diligenciados | Botón “Crear y agregar variantes” |
| [x] | 7.3 Generación de variantes | `fig-7-3-generacion-de-variantes.png` | /company/dashboard?tab=products (ventana “Generar combinaciones”) | Ejes seleccionados y combinaciones listadas | Botón “Crear seleccionadas” |
| [x] | 7.4 Variante | `fig-7-4-variante.png` | /company/dashboard?tab=products (ventana “Agregar variante”) | Precio, stock e imágenes con una marcada como “Principal” | Estrella “Principal” |
| [ ] | — Descuento | `fig-0-descuento.png` | /company/dashboard?tab=products (edición del producto) | Descuento diligenciado | Campos de descuento |
| [x] | 7.5 Lista de productos | `fig-7-6-lista-de-productos.png` | /company/dashboard?tab=products | Lista con productos activos, inactivos y agotados | Acciones de una fila |
| [x] | 7.6 Pedidos de la empresa | `fig-7-7-pedidos-de-la-empresa.png` | /company/dashboard?tab=orders | Pestañas y lista de pedidos | Pestañas y buscador |
| [ ] | — Información de envío | `fig-0-informacion-de-envio.png` | /company/dashboard?tab=orders (detalle del pedido) | Transportadora y número de guía diligenciados | Botón “Guardar información de envío” |
| [ ] | — Cambio de estado | `fig-0-cambio-de-estado.png` | /company/dashboard?tab=orders (pedido “Pagado”) | Detalle del pedido con el botón de avance | Botón “Iniciar procesamiento” |
| [x] | 7.7 Pestañas de devoluciones | `fig-7-10-pestanas-de-devoluciones.png` | /company/dashboard?tab=returns | Pestañas “Todas”, “En revisión”, “Aprobadas” y “Rechazadas” con solicitudes | Pestañas |
| [ ] | — Resolución de devolución | `fig-0-resolucion-de-devolucion.png` | /company/dashboard?tab=returns (detalle) | Solicitud “En revisión” con el motivo del comprador | Botones “Aprobar devolución” y “Rechazar devolución” |
| [x] | 7.8 Resumen financiero | `fig-7-12-resumen-financiero.png` | /company/dashboard?tab=finance | Resumen con valores | Indicadores del resumen |
| [x] | 7.9 Cuenta bancaria | `fig-7-13-cuenta-bancaria.png` | /company/dashboard?tab=finance (formulario de cuenta) | Datos diligenciados | Casilla “Cuenta predeterminada” |
| [x] | 7.10 Mi tienda | `fig-7-14-mi-tienda.png` | /company/dashboard (ventana “Mi tienda”) | Logo, banner, información y certificado de la empresa | Botones “Descargar plantilla” y “Editar” |
| [x] | 7.11 Configuración de cuenta de la empresa | `fig-7-16-configuracion-de-cuenta-de-la-empresa.png` | /company/dashboard?tab=profile | Secciones “Perfil”, “Cuenta” y “Seguridad” | Botón “Editar perfil” |

### Empresa con certificado no válido (plataforma web)

Cuenta: Empresa con certificado marcado como inválido (ej. GameZone, gamezone@rehnimarket.test); Empresa con certificado marcado como inválido (sin sesión)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.4 Certificado no válido | `fig-5-7-certificado-no-valido.png` | /login (ventana “Certificado no válido”) | Ventana abierta después de intentar iniciar sesión con una empresa cuyo certificado fue marcado como inválido, con el motivo visible | Botón “Actualizar certificado” |
| [ ] | — Actualización del certificado | `fig-0-actualizacion-del-certificado.png` | /actualizar-certificado | Correo, contraseña y PDF seleccionado | Campo “Nuevo certificado” |

Carpeta: `docs/Manuales/capturas/empresa/`

## Manual del Administrador y Owner

### Visitante (plataforma web)

Cuenta: Visitante (sin iniciar sesión)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.1 Página de inicio | `fig-5-1-pagina-de-inicio.png` | / | Menú superior, anuncios del carrusel, categorías, “Ofertas especiales”, “Novedades” y la sección “¿Tienes una empresa?” | Menú superior (recuadro rojo) |
| [x] | 5.2 Inicio de sesión | `fig-5-5-inicio-de-sesion.png` | /login (página “Bienvenido de nuevo”) | Correo y contraseña diligenciados | Botón “Iniciar sesión” e icono del ojo |
| [x] | 5.4 Solicitud de recuperación | `fig-5-7-solicitud-de-recuperacion.png` | /forgot-password (página “¿Olvidaste tu contraseña?”) | Correo digitado | Botón “Enviar código” |
| [ ] | — Nueva contraseña | `fig-0-nueva-contrasena.png` | /reset-password (página “Nueva contraseña”) | Código y nueva contraseña diligenciados | Botón “Guardar nueva contraseña” |
| [x] | 9.1 Mensaje del servidor | `fig-9-1-mensaje-del-servidor.png` | /login | Alerta “Correo o contraseña incorrecta.” después de un intento fallido | Alerta (recuadro rojo) |
| [x] | 9.2 Validación en vivo | `fig-9-2-validacion-en-vivo.png` | /register-user | Mensaje “El número de teléfono debe tener exactamente 10 dígitos.” bajo el campo | Mensaje bajo el campo |
| [ ] | — Sesión expirada | `fig-0-sesion-expirada.png` | /login | Aviso “Tu sesión ha expirado. Inicia sesión nuevamente.” | Aviso |
| [x] | 9.3 Estado vacío | `fig-9-4-estado-vacio.png` | /cart | Mensaje “Tu carrito está vacío” | Mensaje del estado vacío |

### Comprador (plataforma web)

Cuenta: Comprador — cuenta de prueba registrada en /register-user (ej. comprador@rehnimarket.test)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 5.3 Menú de la cuenta | `fig-5-6-menu-de-la-cuenta.png` | / (sesión iniciada) | Menú de la cuenta desplegado con nombre, correo y rol | Menú desplegado (recuadro rojo) |
| [x] | 5.5 Cierre de sesión | `fig-5-9-cierre-de-sesion.png` | /user/dashboard (menú lateral) | Menú lateral completo del panel | Opción “Cerrar sesión” al final del menú |
| [x] | 6.2 Elementos de la interfaz | `fig-6-2-elementos-de-la-interfaz.png` | /user/dashboard | Panel con el menú lateral, la barra superior, el contenido y una alerta de éxito visible | Menú lateral, barra superior y alerta (recuadros rojos) |
| [x] | 6.3 Menú de la tienda | `fig-6-3-menu-de-la-tienda.png` | / | Menú superior con todas sus opciones visibles, incluidas “Ofertas” y “Novedades” | Opciones del menú y los iconos de búsqueda, favoritos y carrito |

### Administrador (plataforma web)

Cuenta: Administrador — cuenta de prueba con rol admin (asignado por el propietario)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 7.1 Panel Inicio del administrador | `fig-7-1-panel-inicio-del-administrador.png` | /admin/dashboard | Indicadores de usuarios y empresas, usuarios recientes y actividad reciente | Indicadores superiores |
| [x] | 7.2 Empresas | `fig-7-2-empresas.png` | /admin/dashboard?tab=companies | Filtros y lista con empresas en distintos estados | Filtro de certificado y botón “Ver empresa” |
| [ ] | — Revisión del certificado | `fig-0-revision-del-certificado.png` | /admin/dashboard?tab=companies (ventana “Revisar certificado”) | Opciones y motivo diligenciado | Opciones de la decisión |
| [ ] | — Suspensión de empresa | `fig-0-suspension-de-empresa.png` | /admin/dashboard?tab=companies (ventana “¿Suspender la empresa…?”) | Motivo diligenciado | Botón “Suspender empresa” |
| [x] | 7.3 Usuarios | `fig-7-5-usuarios.png` | /admin/dashboard?tab=users (ventana “Detalle de usuario”) | Detalle en modo edición con el cambio de rol | Campo “Cambio de rol” y botón “Guardar cambios” |
| [x] | 7.4 Atributos de categoría | `fig-7-6-atributos-de-categoria.png` | /admin/dashboard?tab=products (ventana “Atributos y variantes”) | Atributos de una categoría con sus opciones | Botón “Agregar” |
| [x] | 7.5 Transportadoras | `fig-7-7-transportadoras.png` | /admin/dashboard?tab=carriers | Lista y formulario de transportadora | Botón “Nueva transportadora” |
| [x] | 7.6 Tipos de anuncio | `fig-7-8-tipos-de-anuncio.png` | /admin/dashboard?tab=hero (ventana “Nuevo anuncio”) | “Tipo de anuncio” desplegado y una imagen cargada | Lista “Tipo de anuncio” |
| [x] | 7.7 Vista previa del anuncio | `fig-7-9-vista-previa-del-anuncio.png` | /admin/dashboard?tab=hero (ventana “Vista previa del anuncio”) | Vista “Desktop / tablet” y “Móvil” | Las dos vistas |
| [ ] | — Detalle del reporte | `fig-0-detalle-del-reporte.png` | /admin/dashboard?tab=reports (ventana “Detalle del reporte”) | Reporte con evidencias y acciones | Botones “Marcar en revisión”, “Resolver” y “Rechazar” |
| [x] | 7.8 Recarga de RehniCoin | `fig-7-11-recarga-de-rehnicoin.png` | /admin/dashboard?tab=wallet | Formulario diligenciado y “Últimas recargas” | Botón “Recargar saldo” |
| [ ] | — Corrección de recarga | `fig-0-correccion-de-recarga.png` | /admin/dashboard?tab=wallet (ventana “Corregir recarga”) | Nueva cantidad y motivo | Campo “Nueva cantidad correcta (RC)” |
| [x] | 7.10 Configuración de cuenta del administrador | `fig-7-16-configuracion-de-cuenta-del-administrador.png` | /admin/dashboard?tab=account | Secciones “Perfil”, “Cuenta” y “Seguridad” | Botón “Cambiar contraseña” |

### Propietario (plataforma web)

Cuenta: Propietario — cuenta owner del seed (OWNER_DEFAULT)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 6.4 Menú del panel administrativo | `fig-6-4-menu-del-panel-administrativo.png` | /admin/dashboard | Menú lateral expandido con “Liquidaciones” visible | Opciones del menú lateral y “Liquidaciones” |
| [x] | 7.9 Filtros de liquidaciones | `fig-7-13-filtros-de-liquidaciones.png` | /admin/dashboard?tab=payouts | Filtros y lista de liquidaciones | Filtros “Todas”, “Pendientes”, “Procesando”, “Pagadas” y “Fallidas” |
| [ ] | — Generación de liquidación | `fig-0-generacion-de-liquidacion.png` | /admin/dashboard?tab=payouts (ventana “Generar liquidación”) | Vista previa calculada | Vista previa y botón “Generar liquidación” |
| [ ] | — Pago de liquidación | `fig-0-pago-de-liquidacion.png` | /admin/dashboard?tab=payouts (ventana “Marcar liquidación como pagada”) | Valor y cuenta destino | Botón “Confirmar pago” |

Carpeta: `docs/Manuales/capturas/administrador/`

## Manual técnico

### Propietario (plataforma web)

Cuenta: Propietario — cuenta owner del seed (OWNER_DEFAULT)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 4.1 Administración de usuarios | `fig-4-1-administracion-de-usuarios.png` | https://<dominio>/admin/dashboard?tab=users | Lista de usuarios con roles distintos y la ventana “Detalle de usuario” abierta | Columna “Rol” y acciones de la fila |

### Equipo local con la CA de Caddy instalada (sin iniciar sesión) (plataforma web)

Cuenta: Equipo local con la CA de Caddy instalada (sin iniciar sesión)

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [ ] | — Aplicación con HTTPS | `fig-0-aplicacion-con-https.png` | https://rehnimarket | Página de inicio abierta en el navegador con el candado de conexión segura y el certificado de la CA local de Caddy reconocido como válido | Candado y detalle del certificado |
| [ ] | — Documentación de la API | `fig-0-documentacion-de-la-api.png` | https://api.rehnimarket/docs | Swagger UI con DOCS_ENABLED=true y los grupos de endpoints desplegados | Título “RehniMarket API 2.6.0” y la lista de grupos |

### Cuenta con acceso al proyecto en SonarCloud (plataforma web)

Cuenta: Cuenta con acceso al proyecto en SonarCloud

| ✓ | Figura | Archivo | Ruta o pantalla | Estado que debe mostrar | Qué resaltar |
|---|---|---|---|---|---|
| [x] | 6.1 Panel de SonarCloud | `fig-6-2-panel-de-sonarcloud.png` | https://sonarcloud.io (proyecto RehniMarket) | Resumen del último análisis de develop con el quality gate y las métricas de confiabilidad, seguridad y mantenibilidad | Estado del quality gate |

Carpeta: `docs/Manuales/capturas/tecnico/`
