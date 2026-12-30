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

export function AllocateSheet({
  isPresented,
  onDismiss,
}: {
  isPresented: boolean;
  onDismiss: () => void;
}) {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSheetStyles(c), [c]);
  const { pockets, summary, transferBetweenPockets } = useJagaSaku();

  const targets = useMemo(() => pockets.filter((p) => p.type !== 'unallocated'), [pockets]);
  const [targetId, setTargetId] = useState(targets[0]?.id ?? 'pk-makan');
  const [rawDigits, setRawDigits] = useState('0');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPresented) {
      setRawDigits(String(summary.unallocatedBalance));
      setError(null);
    }
  }, [isPresented, summary.unallocatedBalance]);

  const amountInt = parseDigitsToInt(rawDigits);

  const handleKey = (key: string) => {
    setError(null);
    if (key === 'DEL') {
      setRawDigits((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    setRawDigits((prev) => {
      const next = prev === '0' ? key : `${prev}${key}`;
      return next.length > 10 ? prev : next;
    });
  };

  const handleAllocate = () => {
    if (amountInt <= 0) {
      setError('Masukkan nominal pembagian.');
      return;
    }
    if (amountInt > summary.unallocatedBalance) {
      setError(`Melebihi saldo Belum Dialokasikan (${formatRupiah(summary.unallocatedBalance)}).`);
      return;
    }
    transferBetweenPockets('pk-unallocated', targetId, amountInt, 'Alokasi kantong');
    onDismiss();
  };

  return (
    <AppSheet isPresented={isPresented} onDismiss={onDismiss}>
        <View style={styles.container}>
          <View style={{ gap: 4 }}>
            <Text style={styles.title}>Bagi Kantong</Text>
            <Text style={styles.subtitle}>
              Tersedia di Belum Dialokasikan: {formatRupiah(summary.unallocatedBalance)}
            </Text>
          </View>

          <View style={styles.nominalBox}>
            <Text style={styles.nominalLabel}>NOMINAL ALOKASI</Text>
            <View style={styles.nominalRow}>
              <Text style={styles.currency}>Rp</Text>
              <Text style={styles.nominalValue}>{formatDigits(rawDigits)}</Text>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>TUJUAN KANTONG</Text>
            <View style={styles.chipRow}>
              {targets.map((p) => {
                const active = targetId === p.id;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setTargetId(p.id)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={handleAllocate}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.primaryBtnText}>Alokasikan {formatRupiah(amountInt)}</Text>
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
