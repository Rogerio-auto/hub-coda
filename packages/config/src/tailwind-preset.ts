/**
 * Hub Design Tokens — consumed by Tailwind v4 via @theme blocks and by
 * packages/ui primitives. Dark-first, OKLCH-based, cinematographic.
 *
 * These tokens are the source of truth. Tailwind's tailwind.css imports them
 * as CSS custom properties under @theme.
 */

export const colors = {
  // Neutral surfaces — perceptually uniform OKLCH ladder, dark-first.
  bg: 'oklch(0.13 0.005 260)',
  surface1: 'oklch(0.165 0.006 260)',
  surface2: 'oklch(0.195 0.007 260)',
  surface3: 'oklch(0.235 0.008 260)',
  border: 'oklch(1 0 0 / 0.10)',
  borderStrong: 'oklch(1 0 0 / 0.18)',

  // Text
  fg: 'oklch(0.97 0.005 260)',
  fgMuted: 'oklch(0.78 0.01 260)',
  fgSubtle: 'oklch(0.58 0.01 260)',

  // Accent — âmbar/lima quente, dialoga com Coda
  accent: 'oklch(0.82 0.17 85)',
  accentFg: 'oklch(0.18 0.02 85)',
  accentHover: 'oklch(0.86 0.18 85)',
  accentPress: 'oklch(0.76 0.16 85)',
  accentRing: 'oklch(0.82 0.17 85 / 0.35)',

  // Semantic
  success: 'oklch(0.78 0.16 155)',
  warning: 'oklch(0.82 0.15 75)',
  danger: 'oklch(0.68 0.22 25)',
  info: 'oklch(0.78 0.13 240)',
} as const;

export const fonts = {
  sans: "'Geist Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  display: "'Fraunces', 'Geist Sans', Georgia, serif",
} as const;

export const radii = {
  xs: '2px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
  full: '9999px',
} as const;

export const motion = {
  easeSmooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeSnap: 'cubic-bezier(0.2, 0.9, 0.3, 1.2)',
  durationFast: '150ms',
  durationBase: '220ms',
  durationSlow: '350ms',
} as const;

export type HubTokens = {
  colors: typeof colors;
  fonts: typeof fonts;
  radii: typeof radii;
  motion: typeof motion;
};

export const tokens: HubTokens = { colors, fonts, radii, motion };
