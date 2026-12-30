import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createRiwayatStyles(c: AppPalette) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: c.surface,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.md,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.2,
      color: c.text,
    },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: Radius.pill,
      backgroundColor: c.subtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
      paddingHorizontal: Spacing.xl,
      paddingBottom: 14,
    },
    filterPill: {
      minHeight: 40,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: c.hairline,
      backgroundColor: c.surface,
      justifyContent: 'center',
    },
    filterPillActive: {
      borderColor: c.brand,
      backgroundColor: c.brandSoft,
    },
    filterText: {
      fontSize: 12,
      fontWeight: '500',
      color: c.text,
    },
    filterTextActive: {
      fontWeight: '600',
      color: c.brandText,
    },
    listContent: {
      paddingBottom: Spacing.xxl,
    },
    dateStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingVertical: 9,
      backgroundColor: c.canvas,
    },
    dateText: {
      fontSize: 12,
      fontWeight: '600',
      color: c.textSecondary,
    },
    netText: {
      fontSize: 12,
      fontWeight: '500',
      color: c.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    netTextPositive: {
      color: c.success,
    },
    txRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingVertical: 14,
      minHeight: 62,
      backgroundColor: c.surface,
      gap: Spacing.md,
    },
    txRowPressed: {
      backgroundColor: c.canvas,
    },
    txLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      flex: 1,
    },
    txTextWrap: {
      flex: 1,
      gap: 2,
    },
    txTitle: {
      fontSize: 15,
      fontWeight: '500',
      color: c.text,
    },
    txSub: {
      fontSize: 12,
      color: c.textSecondary,
    },
    txAmount: {
      fontSize: 15,
      fontWeight: '600',
      color: c.text,
      fontVariant: ['tabular-nums'],
    },
    txAmountIncome: {
      color: c.success,
    },
    txAmountMuted: {
      color: c.textMuted,
    },
    rowDivider: {
      height: StyleSheet.hairlineWidth,
      marginLeft: 56,
      marginRight: Spacing.xl,
      backgroundColor: c.hairline,
    },
    emptyBox: {
      padding: Spacing.xxxl,
      alignItems: 'center',
      gap: Spacing.sm,
    },
    emptyTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: c.text,
    },
    emptySub: {
      fontSize: 13,
      color: c.textSecondary,
      textAlign: 'center',
    },
  });
}
