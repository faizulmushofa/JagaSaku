import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createOnboardingStyles(c: AppPalette) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: c.surface,
    },
    body: {
      flex: 1,
      paddingHorizontal: Spacing.xxl,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.lg,
      gap: Spacing.xl,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    brandName: {
      fontSize: 18,
      fontWeight: '600',
      color: c.text,
    },
    copyGroup: {
      gap: Spacing.sm,
    },
    title: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
      letterSpacing: -0.4,
      color: c.text,
    },
    subtitle: {
      fontSize: 15,
      lineHeight: 22,
      color: c.textSecondary,
    },
    inputBox: {
      borderRadius: 18,
      borderCurve: 'continuous',
      paddingHorizontal: Spacing.xl,
      paddingVertical: 18,
      gap: 6,
      backgroundColor: c.brandSoft,
      borderWidth: 1.5,
      borderColor: c.brand,
    },
    inputLabel: {
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.9,
      color: c.brandText,
    },
    amountRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    currency: {
      fontSize: 22,
      fontWeight: '600',
      color: c.textSecondary,
    },
    amountValue: {
      fontSize: 36,
      fontWeight: '700',
      letterSpacing: -0.5,
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    inputHint: {
      fontSize: 12,
      color: c.textSecondary,
    },
    presetsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    presetPill: {
      minHeight: 40,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: Radius.pill,
      backgroundColor: c.subtle,
      justifyContent: 'center',
    },
    presetText: {
      fontSize: 13,
      fontWeight: '500',
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    spacer: {
      flex: 1,
    },
    ctaBtn: {
      minHeight: 52,
      borderRadius: Radius.pill,
      backgroundColor: c.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ctaText: {
      fontSize: 15,
      fontWeight: '600',
      color: c.textOnInk,
    },
    keypad: {
      backgroundColor: c.canvas,
      paddingHorizontal: Spacing.lg,
      paddingTop: 14,
      paddingBottom: Spacing.xl,
      gap: 10,
    },
    keyRow: {
      flexDirection: 'row',
      gap: 10,
    },
    keyBtn: {
      flex: 1,
      minHeight: 52,
      borderRadius: 14,
      borderCurve: 'continuous',
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    keyBtnAlt: {
      backgroundColor: c.subtle,
    },
    keyText: {
      fontSize: 21,
      fontWeight: '500',
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    keyTextSmall: {
      fontSize: 16,
    },
  });
}
