import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getPalette, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { AppIcon } from './app-icon';

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & {
    icon: 'auto_awesome' | 'account_balance_wallet' | 'document_scanner' | 'receipt_long' | 'person';
    label: string;
  };

function WebTabButton({ icon, label, isFocused, ...props }: TabButtonProps) {
  const c = getPalette(useColorScheme());
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tabItem,
        isFocused && { backgroundColor: c.brandTint },
        pressed && { opacity: 0.75 },
      ]}>
      <AppIcon android={icon} size={23} color={isFocused ? c.brand : c.textSecondary} />
      <Text
        style={[
          styles.tabLabel,
          { color: isFocused ? c.brandText : c.textSecondary, fontWeight: isFocused ? '600' : '500' },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function AppTabs() {
  const c = getPalette(useColorScheme());
  return (
    <Tabs>
      <View style={[styles.shell, { backgroundColor: c.canvas }]}>
        <TabSlot style={{ flex: 1 }} />
        <View style={[styles.barWrap, { backgroundColor: c.surface, borderTopColor: c.hairline }]}>
          <TabList style={styles.barInner}>
            <TabTrigger name="index" href="/" asChild>
              <WebTabButton icon="auto_awesome" label="AI" />
            </TabTrigger>
            <TabTrigger name="saldo" href="/saldo" asChild>
              <WebTabButton icon="account_balance_wallet" label="Saldo" />
            </TabTrigger>
            <TabTrigger name="scan" href="/scan" asChild>
              <WebTabButton icon="document_scanner" label="Scan" />
            </TabTrigger>
            <TabTrigger name="riwayat" href="/riwayat" asChild>
              <WebTabButton icon="receipt_long" label="Riwayat" />
            </TabTrigger>
            <TabTrigger name="akun" href="/akun" asChild>
              <WebTabButton icon="person" label="Akun" />
            </TabTrigger>
          </TabList>
        </View>
      </View>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  barWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.sm,
  },
  barInner: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MaxContentWidth,
    justifyContent: 'space-between',
    gap: 6,
  },
  tabItem: {
    flex: 1,
    minHeight: 58,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
  },
  tabLabel: {
    fontSize: 12,
  },
});
