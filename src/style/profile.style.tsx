import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createProfileStyles(c: AppPalette) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: c.surface,
    },
    flex: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.hairline,
    },
    backBtn: {
      width: 44,
      height: 44,
      borderRadius: Radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: c.text,
    },
    scrollContent: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xxl,
      paddingBottom: Spacing.xxxl,
      gap: Spacing.xxl,
    },
    avatarSection: {
      alignItems: 'center',
      gap: Spacing.md,
    },
    avatarCircle: {
      width: 84,
      height: 84,
      borderRadius: Radius.pill,
      backgroundColor: c.brandTint,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarImage: {
      width: 84,
      height: 84,
      borderRadius: Radius.pill,
    },
    avatarInitial: {
      fontSize: 32,
      fontWeight: '700',
      color: c.brandText,
    },
    avatarActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.lg,
    },
    photoBtnText: {
      fontSize: 14,
      fontWeight: '600',
      color: c.brandText,
    },
    removeBtnText: {
      fontSize: 14,
      fontWeight: '500',
      color: c.critical,
    },
    form: {
      gap: 20,
    },
    fieldGroup: {
      gap: 4,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: c.textSecondary,
    },
    input: {
      minHeight: 48,
      borderBottomWidth: 1,
      borderBottomColor: c.hairline,
      fontSize: 16,
      color: c.text,
      paddingVertical: 10,
    },
    fieldHint: {
      fontSize: 12,
      color: c.textMuted,
      marginTop: 2,
    },
    errorText: {
      fontSize: 13,
      color: c.critical,
    },
    successText: {
      fontSize: 13,
      color: c.success,
    },
    footer: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.xl,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.hairline,
      backgroundColor: c.surface,
    },
    saveBtn: {
      minHeight: 52,
      borderRadius: Radius.pill,
      backgroundColor: c.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveBtnText: {
      fontSize: 15,
      fontWeight: '600',
      color: c.textOnInk,
    },
  });
}
