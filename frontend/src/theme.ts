// Theme constants — Gaon Bazzar AI

export const COLORS = {
  primary: "#F5A623",        // Haldi yellow
  primaryDark: "#D88A0E",
  primaryFg: "#422800",
  secondary: "#8B5E3C",      // Mitti brown
  secondaryFg: "#FFFFFF",
  success: "#4CAF50",        // Leaf green
  successFg: "#FFFFFF",
  danger: "#E53935",
  dangerFg: "#FFFFFF",
  background: "#FFF8E7",     // Cream white
  surface: "#FFFFFF",
  surfaceAlt: "#FAF3E0",
  textPrimary: "#2D1A11",
  textSecondary: "#5C4A42",
  textMuted: "#8C7A6F",
  border: "#E8D9C5",
  accent: "#87CEEB",         // Sky blue (voice)
  transactionIn: "#4CAF50",
  transactionOut: "#E53935",
} as const;

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
} as const;

export const RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 20, pill: 999,
} as const;

export const TYPE = {
  h1: { fontSize: 28, fontWeight: "800" as const, color: COLORS.textPrimary },
  h2: { fontSize: 22, fontWeight: "800" as const, color: COLORS.textPrimary },
  h3: { fontSize: 18, fontWeight: "700" as const, color: COLORS.textPrimary },
  body: { fontSize: 16, color: COLORS.textPrimary },
  small: { fontSize: 14, color: COLORS.textSecondary },
  button: { fontSize: 17, fontWeight: "700" as const },
} as const;
