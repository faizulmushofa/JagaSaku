import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

export function AppIcon({
  android,
  ios,
  size = 20,
  color,
}: {
  android: Exclude<SymbolName, string>['android'];
  ios?: Exclude<SymbolName, string>['ios'];
  size?: number;
  color: string;
}) {
  return (
    <SymbolView
      name={{ android, web: android, ios: ios ?? 'circle' }}
      size={size}
      tintColor={color}
      resizeMode="scaleAspectFit"
    />
  );
}
