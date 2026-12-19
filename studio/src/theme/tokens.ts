export const COLORS = {
  bg: '#0B0F19',
  bgDeep: '#060911',
  surface: '#111827',
  surfaceElevated: '#161F33',
  border: 'rgba(248, 250, 252, 0.10)',
  borderGold: 'rgba(245, 158, 11, 0.40)',
  gold: '#F59E0B',
  goldSoft: 'rgba(245, 158, 11, 0.16)',
  blue: '#38BDF8',
  blueSoft: 'rgba(56, 189, 248, 0.16)',
  red: '#EF4444',
  redSoft: 'rgba(239, 68, 68, 0.16)',
  green: '#10B981',
  greenSoft: 'rgba(16, 185, 129, 0.16)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textDim: '#64748B',
} as const;

export const FONTS = {
  sans: '"Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  serif: '"Georgia", "Times New Roman", serif',
  mono: '"JetBrains Mono", "Consolas", "Courier New", monospace',
} as const;

export const SPRINGS = {
  crisp: { damping: 16, stiffness: 150, mass: 0.8 },
  smooth: { damping: 20, stiffness: 90, mass: 1.0 },
  punch: { damping: 12, stiffness: 180, mass: 0.7 },
} as const;

export const SAFE_ZONES = {
  short: {
    top: 130,
    bottom: 340,
    horizontal: 64,
  },
  longform: {
    top: 80,
    bottom: 96,
    horizontal: 110,
  },
} as const;

export const ACCENT_MAP = {
  gold: { hex: COLORS.gold, soft: COLORS.goldSoft },
  blue: { hex: COLORS.blue, soft: COLORS.blueSoft },
  red: { hex: COLORS.red, soft: COLORS.redSoft },
  green: { hex: COLORS.green, soft: COLORS.greenSoft },
} as const;

export type AccentColor = keyof typeof ACCENT_MAP;
