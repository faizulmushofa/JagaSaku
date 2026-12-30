import { View } from 'react-native';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Minimal geometric pocket-shield mark matching Figma BrandMark (ink + sky dot).
 */
export function BrandMark({ size = 32 }: { size?: number }) {
  const c = getPalette(useColorScheme());
  const innerW = Math.round(size * 0.56);
  const innerH = Math.round(size * 0.48);
  const dotSize = Math.max(4, Math.round(size * 0.14));

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        borderCurve: 'continuous',
        backgroundColor: c.ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View
        style={{
          width: innerW,
          height: innerH,
          borderRadius: Math.round(innerH * 0.34),
          borderCurve: 'continuous',
          borderWidth: Math.max(1.5, size * 0.065),
          borderColor: c.textOnInk,
          justifyContent: 'center',
          alignItems: 'flex-end',
          paddingRight: Math.max(2, Math.round(size * 0.06)),
        }}>
        <View
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize,
            backgroundColor: c.brandBright,
          }}
        />
      </View>
    </View>
  );
}
