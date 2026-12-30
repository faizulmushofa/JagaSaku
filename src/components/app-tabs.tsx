import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { getPalette } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const c = getPalette(scheme);

  return (
    <NativeTabs
      backgroundColor={c.surface}
      indicatorColor={c.brandTint}
      tintColor={c.brand}
      labelVisibilityMode="labeled"
      labelStyle={{
        default: { color: c.textSecondary, fontSize: 12, fontWeight: '500' },
        selected: { color: c.brandText, fontSize: 12, fontWeight: '700' },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>AI</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="sparkles" md="auto_awesome" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="saldo">
        <NativeTabs.Trigger.Label>Saldo</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="wallet.pass" md="account_balance_wallet" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="scan">
        <NativeTabs.Trigger.Label>Scan</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="doc.viewfinder" md="document_scanner" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="riwayat">
        <NativeTabs.Trigger.Label>Riwayat</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet" md="receipt_long" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="akun">
        <NativeTabs.Trigger.Label>Akun</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person" md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
