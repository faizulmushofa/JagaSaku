import '@/global.css';

import { Platform } from 'react-native';

/**
 * JagaSaku design tokens (Clean Light Sky Blue + declared Dark pair).
 * Aligned with Figma: JagaSaku — Android v1.1.
 */
export const Palette = {
  light: {
    canvas: '#F7F8FA',
    surface: '#FFFFFF',
    subtle: '#F0F3F7',
    ink: '#0D1526',
    text: '#0D1526',
    textSecondary: '#4A5568',
    textMuted: '#64748B',
    textOnInk: '#FFFFFF',
    brand: '#0284C7',
    brandBright: '#38BDF8',
    brandTint: '#E0F2FE',
    brandSoft: '#F0F9FF',
    brandText: '#0369A1',
    success: '#047857',
    successTint: '#DCFCE7',
    successTrack: '#BBF7D0',
    warning: '#B45309',
    warningAccent: '#F59E0B',
    warningTint: '#FEF3C7',
    critical: '#B91C1C',
    criticalAccent: '#EF4444',
    criticalTint: '#FEE2E2',
    hairline: '#E3E8EF',
    borderStrong: '#0D1526',
    scrim: 'rgba(13, 21, 38, 0.42)',
    viewfinder: '#111827',
    categoryFood: '#EA580C',
    categoryTransport: '#0284C7',
  },
  dark: {
    canvas: '#070B14',
    surface: '#0D1526',
    subtle: '#1E293B',
    ink: '#F8FAFC',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    textOnInk: '#0D1526',
    brand: '#38BDF8',
    brandBright: '#7DD3FC',
    brandTint: '#0C4A6E',
    brandSoft: '#082F49',
    brandText: '#7DD3FC',
    success: '#34D399',
    successTint: '#064E3B',
    successTrack: '#065F46',
    warning: '#FCD34D',
    warningAccent: '#F59E0B',
    warningTint: '#78350F',
    critical: '#FCA5A5',
    criticalAccent: '#EF4444',
    criticalTint: '#7F1D1D',
    hairline: '#1E293B',
    borderStrong: '#94A3B8',
    scrim: 'rgba(0, 0, 0, 0.65)',
    viewfinder: '#020617',
    categoryFood: '#FB923C',
    categoryTransport: '#38BDF8',
  },
} as const;

export type AppPalette = typeof Palette.light | typeof Palette.dark;

// Backwards-compatible map used by existing starter components
export const Colors = {
  light: {
    text: Palette.light.text,
    background: Palette.light.canvas,
    backgroundElement: Palette.light.subtle,
    backgroundSelected: Palette.light.brandTint,
    textSecondary: Palette.light.textSecondary,
  },
  dark: {
    text: Palette.dark.text,
    background: Palette.dark.canvas,
    backgroundElement: Palette.dark.subtle,
    backgroundSelected: Palette.dark.brandTint,
    textSecondary: Palette.dark.textSecondary,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  card: 22,
  sheet: 28,
  pill: 999,
} as const;

export const Shadows = {
  card: '0 2px 12px rgba(13, 21, 38, 0.045)',
  sheet: '0 -4px 24px rgba(13, 21, 38, 0.14)',
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export function getPalette(scheme: string | null | undefined): AppPalette {
  return scheme === 'dark' ? Palette.dark : Palette.light;
}
