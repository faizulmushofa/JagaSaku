import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { BrandMark } from '@/components/brand-mark';
import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDigits, parseDigitsToInt } from '@/utils/format';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createOnboardingStyles } from '@/style/onboarding.style';

const PRESETS = [
  ['Rp500rb', '500000'],
  ['Rp1jt', '1000000'],
  ['Rp3jt', '3000000'],
  ['Rp5jt', '5000000'],
] as const;

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['000', '0', 'DEL'],
] as const;

export default function OnboardingScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createOnboardingStyles(c), [c]);
  const { resetWithInitialBalance } = useJagaSaku();

  const [rawDigits, setRawDigits] = useState('5000000');

  const handleKey = (key: string) => {
    if (key === 'DEL') {
      setRawDigits((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    setRawDigits((prev) => {
      const next = prev === '0' ? key : `${prev}${key}`;
      return next.length > 11 ? prev : next;
    });
  };

  const handleStart = () => {
    resetWithInitialBalance(parseDigitsToInt(rawDigits));
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.body}>
        <View style={styles.brandRow}>
          <BrandMark size={38} />
          <Text style={styles.brandName}>JagaSaku</Text>
        </View>

        <View style={styles.copyGroup}>
          <Text style={styles.title}>Berapa total uangmu sekarang?</Text>
          <Text style={styles.subtitle}>
            Cukup masukkan satu angka total. Pembagian kantong belanja dan tabungan bisa diatur nanti.
          </Text>
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.inputLabel}>TOTAL SALDO SAAT INI</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currency}>Rp</Text>
            <Text selectable style={styles.amountValue}>
              {formatDigits(rawDigits)}
            </Text>
          </View>
          <Text style={styles.inputHint}>
            Masuk ke kantong Belum Dialokasikan.
          </Text>
        </View>

        <View style={styles.presetsRow}>
          {PRESETS.map(([label, digits]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              onPress={() => setRawDigits(digits)}
              style={({ pressed }) => [styles.presetPill, pressed && { opacity: 0.7 }]}>
              <Text style={styles.presetText}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.spacer} />

        <Pressable
          accessibilityRole="button"
          onPress={handleStart}
          style={({ pressed }) => [styles.ctaBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.ctaText}>Mulai JagaSaku</Text>
        </Pressable>
      </View>

      <View style={styles.keypad}>
        {KEY_ROWS.map((row) => (
          <View key={row.join('-')} style={styles.keyRow}>
            {row.map((k) => {
              const isDel = k === 'DEL';
              return (
                <Pressable
                  key={k}
                  accessibilityRole="button"
                  accessibilityLabel={isDel ? 'Hapus digit' : k}
                  onPress={() => handleKey(k)}
                  style={({ pressed }) => [
                    styles.keyBtn,
                    isDel && styles.keyBtnAlt,
                    pressed && { opacity: 0.65 },
                  ]}>
                  {isDel ? (
                    <AppIcon android="backspace" ios="delete.left" size={20} color={c.text} />
                  ) : (
                    <Text style={[styles.keyText, k === '000' && styles.keyTextSmall]}>{k}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}
