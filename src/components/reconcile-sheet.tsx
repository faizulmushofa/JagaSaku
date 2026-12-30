import { AppSheet } from './app-sheet';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDigits, formatRupiah, parseDigitsToInt } from '@/utils/format';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createSheetStyles } from '@/style/sheet.style';

import { AppIcon } from './app-icon';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['000', '0', 'DEL'],
] as const;

export function ReconcileSheet({
  isPresented,
  onDismiss,
}: {
  isPresented: boolean;
  onDismiss: () => void;
}) {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSheetStyles(c), [c]);
  const { pockets, summary, reconcileBalance } = useJagaSaku();

  const [rawDigits, setRawDigits] = useState(String(summary.totalBalance));
  const [pocketId, setPocketId] = useState('pk-unallocated');

  useEffect(() => {
    if (isPresented) {
      setRawDigits(String(summary.totalBalance));
      setPocketId('pk-unallocated');
    }
  }, [isPresented, summary.totalBalance]);

  const actualInt = parseDigitsToInt(rawDigits);
  const diffInt = actualInt - summary.totalBalance;

  const handleKey = (key: string) => {
    if (key === 'DEL') {
      setRawDigits((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    setRawDigits((prev) => {
      const next = prev === '0' ? key : `${prev}${key}`;
      return next.length > 10 ? prev : next;
    });
  };

  const handleApply = () => {
    reconcileBalance(actualInt, pocketId);
    onDismiss();
  };

  return (
    <AppSheet isPresented={isPresented} onDismiss={onDismiss}>
        <View style={styles.container}>
          <View style={{ gap: 4 }}>
            <Text style={styles.title}>Sesuaikan Saldo Aktual</Text>
            <Text style={styles.subtitle}>
              Saldo di app sekarang {formatRupiah(summary.totalBalance)}. Masukkan saldo nyata di rekening/dompetmu.
            </Text>
          </View>

          <View style={styles.nominalBox}>
            <Text style={styles.nominalLabel}>SALDO NYATA SEKARANG</Text>
            <View style={styles.nominalRow}>
              <Text style={styles.currency}>Rp</Text>
              <Text style={styles.nominalValue}>{formatDigits(rawDigits)}</Text>
            </View>
            <Text style={styles.subtitle}>
              Selisih: {diffInt > 0 ? '+' : ''}
              {formatRupiah(diffInt)}
            </Text>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>CATAT SELISIH KE KANTONG</Text>
            <View style={styles.chipRow}>
              {pockets.map((p) => {
                const active = pocketId === p.id;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setPocketId(p.id)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleApply}
            style={({ pressed }) => [styles.inkBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.primaryBtnText}>Terapkan Penyesuaian</Text>
          </Pressable>

          <View style={styles.keypad}>
            {KEY_ROWS.map((row) => (
              <View key={row.join('-')} style={styles.keyRow}>
                {row.map((k) => {
                  const isDel = k === 'DEL';
                  return (
                    <Pressable
                      key={k}
                      accessibilityRole="button"
                      onPress={() => handleKey(k)}
                      style={[styles.keyBtn, isDel && styles.keyBtnAlt]}>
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
        </View>
    </AppSheet>
  );
}
