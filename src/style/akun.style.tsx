import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createAkunStyles(c: AppPalette) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: c.surface,
    },
    header: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.sm,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '600',
      letterSpacing: -0.3,
      color: c.text,
    },
    scrollContent: {
      paddingBottom: Spacing.xxxl,
    },
    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.xl,
    },
    avatar: {
      width: 52,
      height: 52,
      borderRadius: Radius.pill,
      backgroundColor: c.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarImage: {
      width: 52,
      height: 52,
      borderRadius: Radius.pill,
    },
    editHint: {
      fontSize: 13,
      fontWeight: '600',
      color: c.brandText,
    },
    avatarText: {
      fontSize: 18,
      fontWeight: '700',
      color: c.brandText,
    },
    profileName: {
      fontSize: 17,
      fontWeight: '600',
      color: c.text,
    },
    profileEmail: {
      fontSize: 13,
      color: c.textSecondary,
    },
    sectionDivider: {
      height: 8,
      backgroundColor: c.canvas,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingVertical: 16,
      minHeight: 58,
      gap: Spacing.md,
    },
    rowPressed: {
      backgroundColor: c.canvas,
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      flex: 1,
    },
    rowLabel: {
      fontSize: 15,
      fontWeight: '500',
      color: c.text,
    },
    rowLabelDanger: {
      color: c.critical,
      fontWeight: '600',
    },
    rowValue: {
      fontSize: 14,
      color: c.textSecondary,
      fontVariant: ['tabular-nums'],
    },
    rowDivider: {
      height: StyleSheet.hairlineWidth,
      marginLeft: 56,
      marginRight: Spacing.xl,
      backgroundColor: c.hairline,
    },
    footer: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xxl,
      fontSize: 12,
      color: c.textMuted,
    },
  });
}
