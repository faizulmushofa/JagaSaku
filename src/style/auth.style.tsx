import { StyleSheet } from 'react-native';

import { type AppPalette, Radius, Spacing } from '@/constants/theme';

export function createAuthStyles(c: AppPalette) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: c.surface,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.xxl,
      paddingTop: Spacing.xxl,
      paddingBottom: Spacing.xl,
    },
    header: {
      gap: 20,
      marginBottom: 28,
    },
    title: {
      fontSize: 30,
      lineHeight: 36,
      fontWeight: '700',
      letterSpacing: -0.6,
      color: c.text,
    },
    backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      minHeight: 40,
      marginLeft: -4,
    },
    backText: {
      fontSize: 14,
      fontWeight: '500',
      color: c.text,
    },
    form: {
      gap: 18,
    },
    fieldGroup: {
      gap: 4,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: c.textSecondary,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      borderBottomWidth: 1,
      borderBottomColor: c.hairline,
      gap: Spacing.sm,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: c.text,
      paddingVertical: 10,
    },
    eyeBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    forgotLink: {
      alignSelf: 'flex-end',
      paddingVertical: 4,
    },
    linkText: {
      fontSize: 13,
      fontWeight: '600',
      color: c.brandText,
    },
    errorText: {
      fontSize: 13,
      color: c.critical,
    },
    successText: {
      fontSize: 13,
      color: c.success,
    },
    actions: {
      marginTop: 28,
      gap: 14,
    },
    primaryBtn: {
      minHeight: 52,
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
    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginVertical: 2,
    },
    dividerLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: c.hairline,
    },
    dividerText: {
      fontSize: 12,
      color: c.textMuted,
    },
    googleBtn: {
      minHeight: 52,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: c.hairline,
      backgroundColor: c.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    googleGlyph: {
      fontSize: 16,
      fontWeight: '700',
      color: c.text,
    },
    googleText: {
      fontSize: 15,
      fontWeight: '500',
      color: c.text,
    },
    footer: {
      marginTop: 'auto',
      paddingTop: 28,
      alignItems: 'center',
      gap: 14,
    },
    footerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    footerText: {
      fontSize: 14,
      color: c.textSecondary,
    },
    demoText: {
      fontSize: 12,
      color: c.textMuted,
    },
  });
}
