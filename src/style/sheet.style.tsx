import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createSheetStyles(c: AppPalette) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.xl,
      gap: 14,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: c.text,
    },
    subtitle: {
      fontSize: 13,
      lineHeight: 19,
      color: c.textSecondary,
    },
    seg: {
      flexDirection: 'row',
      backgroundColor: c.subtle,
      borderRadius: Radius.pill,
      padding: 4,
      gap: 4,
    },
    segBtn: {
      flex: 1,
      minHeight: 38,
      borderRadius: Radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segBtnActive: {
      backgroundColor: c.surface,
    },
    segText: {
      fontSize: 13,
      fontWeight: '500',
      color: c.textSecondary,
    },
    segTextActive: {
      fontWeight: '600',
      color: c.text,
    },
    nominalBox: {
      alignItems: 'center',
      paddingVertical: 6,
      gap: 4,
    },
    nominalLabel: {
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 0.9,
      color: c.textSecondary,
    },
    nominalRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    currency: {
      fontSize: 22,
      fontWeight: '600',
      color: c.textSecondary,
    },
    nominalValue: {
      fontSize: 38,
      fontWeight: '700',
      letterSpacing: -0.6,
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    sectionLabel: {
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 0.9,
      color: c.textSecondary,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    chip: {
      minHeight: 40,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: c.hairline,
      backgroundColor: c.surface,
      justifyContent: 'center',
    },
    chipActive: {
      backgroundColor: c.brandTint,
      borderColor: c.brand,
      borderWidth: 1.5,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '500',
      color: c.text,
    },
    chipTextActive: {
      fontWeight: '600',
      color: c.brandText,
    },
    noteInput: {
      minHeight: 46,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 14,
      borderCurve: 'continuous',
      backgroundColor: c.canvas,
      fontSize: 14,
      color: c.text,
    },
    errorText: {
      fontSize: 12,
      fontWeight: '500',
      color: c.critical,
    },
    primaryBtn: {
      minHeight: 50,
      borderRadius: Radius.pill,
      backgroundColor: c.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    inkBtn: {
      minHeight: 50,
      borderRadius: Radius.pill,
      backgroundColor: c.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryBtnText: {
      fontSize: 15,
      fontWeight: '600',
      color: c.textOnInk,
    },
    ghostBtn: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ghostBtnText: {
      fontSize: 13,
      fontWeight: '500',
      color: c.textSecondary,
    },
    keypad: {
      gap: Spacing.sm,
      paddingTop: 2,
    },
    keyRow: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    keyBtn: {
      flex: 1,
      minHeight: 48,
      borderRadius: 14,
      borderCurve: 'continuous',
      backgroundColor: c.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    keyBtnAlt: {
      backgroundColor: c.subtle,
    },
    keyText: {
      fontSize: 20,
      fontWeight: '500',
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    keyTextSmall: {
      fontSize: 15,
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      padding: 14,
      borderRadius: Radius.lg,
      borderCurve: 'continuous',
      borderWidth: 1,
      borderColor: c.hairline,
      backgroundColor: c.surface,
      gap: Spacing.md,
    },
    optionRowSelected: {
      backgroundColor: c.brandSoft,
      borderColor: c.brand,
      borderWidth: 1.5,
    },
    optionRowWarning: {
      borderColor: c.warningAccent,
    },
    optionBody: {
      flex: 1,
      flexShrink: 1,
      gap: 4,
    },
    optionTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: c.text,
    },
    optionSub: {
      fontSize: 13,
      lineHeight: 19,
      color: c.textSecondary,
    },
    optionExample: {
      fontSize: 12,
      lineHeight: 17,
      fontStyle: 'italic',
      color: c.textMuted,
      marginTop: 2,
    },
    optionSubBrand: {
      color: c.brandText,
    },
    optionSubWarn: {
      color: c.warning,
    },
    avatarPickerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 4,
    },
    avatarPreview: {
      width: 60,
      height: 60,
      borderRadius: Radius.pill,
      backgroundColor: c.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarPreviewText: {
      fontSize: 22,
      fontWeight: '700',
      color: c.brandText,
    },
    avatarBtn: {
      minHeight: 38,
      paddingHorizontal: 14,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: c.hairline,
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarBtnText: {
      fontSize: 13,
      fontWeight: '500',
      color: c.text,
    },
    avatarRemoveText: {
      fontSize: 13,
      fontWeight: '500',
      color: c.critical,
    },
    radioOuter: {
      width: 22,
      height: 22,
      borderRadius: Radius.pill,
      borderWidth: 2,
      borderColor: c.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterSelected: {
      borderColor: c.brand,
      backgroundColor: c.brand,
    },
    radioInner: {
      width: 8,
      height: 8,
      borderRadius: Radius.pill,
      backgroundColor: '#FFFFFF',
    },
  });
}
