/** Paleta de RehniMarket (tema oscuro único, tokens de la web) con la placa clara de la vitrina; ver MOBILE-DESIGN.md. */
export const colors = {
  // Vinotinto de marca: relleno solo en la acción principal; lo seleccionado usa primaryMuted + link.
  primary: "#8B0D35",
  primaryDark: "#650A29",
  primaryMuted: "#2A1119",
  // brand-300 de la web: texto de marca legible sobre fondo oscuro (enlaces, pestaña activa).
  link: "#DB92A9",

  // Rojo de acción de la web, restringido a ofertas, descuentos y problemas de stock.
  offer: "#E51D48",
  offerMuted: "#3A1520",

  success: "#22C55E",
  successMuted: "#10241A",
  stock: "#4ADE80",

  danger: "#EF4444",
  dangerMuted: "#2A1416",

  warning: "#E0A52B",
  warningMuted: "#2A1F0D",

  info: "#3B82F6",
  infoMuted: "#101F33",

  background: "#0F1115",
  surface: "#171A20",
  surfaceElevated: "#1E222A",
  surfaceSunken: "#12151A",

  // La vitrina: las fotos de las tiendas llegan casi siempre sobre fondo blanco y sobre el
  // tema oscuro quedaban como cajas blancas; la placa cálida las vuelve la zona iluminada.
  plate: "#ECEAE6",
  plateIcon: "#4B5563",

  border: "#2A2F38",
  borderStrong: "#3A414D",

  textPrimary: "#F5F5F5",
  textSecondary: "#A5A9B3",
  textMuted: "#767C88",
  textOnPrimary: "#FFFFFF",

  overlay: "#000000A6",
  bannerDot: "#FFFFFF80",
} as const;
