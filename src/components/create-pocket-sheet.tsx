import { AppSheet } from './app-sheet';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createSheetStyles } from '@/style/sheet.style';
import { formatDigits, formatRupiah, parseDigitsToInt } from '@/utils/format';

export function CreatePocketSheet({
  isPresented,
  onDismiss,
}: {
  isPresented: boolean;
  onDismiss: () => void;
}) {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSheetStyles(c), [c]);
  const { summary, addPocket } = useJagaSaku();

  const [name, setName] = useState('');
  const [type, setType] = useState<'spending' | 'protected'>('spending');
  const [allocDigits, setAllocDigits] = useState('');
  const [targetDigits, setTargetDigits] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPresented) {
      setName('');
      setType('spending');
      setAllocDigits('');
      setTargetDigits('');
      setError(null);
    }
  }, [isPresented]);

  const handleSave = () => {
    setError(null);
    const res = addPocket({
      name,
      type,
      initialAllocationInt: parseDigitsToInt(allocDigits),
      targetInt: type === 'protected' ? parseDigitsToInt(targetDigits) : undefined,
    });
    if (!res.ok) {
      setError(res.error ?? 'Gagal membuat kantong.');
      return;
    }
    onDismiss();
  };

  return (
    <AppSheet isPresented={isPresented} onDismiss={onDismiss}>
        <View style={styles.container}>
          <View style={{ gap: 4 }}>
            <Text style={styles.title}>Tambah Kantong</Text>
            <Text style={styles.subtitle}>
              Belum Dialokasikan: {formatRupiah(summary.unallocatedBalance)}
            </Text>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>NAMA KANTONG</Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError(null);
              }}
              placeholder="Contoh: Kopi, Dana Darurat, Kuliah"
              placeholderTextColor={c.textMuted}
              style={styles.noteInput}
              returnKeyType="next"
            />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>TIPE KANTONG</Text>
            <View style={styles.seg}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: type === 'spending' }}
                onPress={() => setType('spending')}
                style={[styles.segBtn, type === 'spending' && styles.segBtnActive]}>
                <Text style={[styles.segText, type === 'spending' && styles.segTextActive]}>
                  Belanja
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: type === 'protected' }}
                onPress={() => setType('protected')}
                style={[styles.segBtn, type === 'protected' && styles.segBtnActive]}>
                <Text style={[styles.segText, type === 'protected' && styles.segTextActive]}>
                  Dilindungi
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>ALOKASI AWAL (OPSIONAL)</Text>
            <TextInput
              value={allocDigits ? formatDigits(allocDigits) : ''}
              onChangeText={(t) => {
                setAllocDigits(t.replace(/\D/g, ''));
                setError(null);
              }}
              placeholder="0"
              placeholderTextColor={c.textMuted}
              keyboardType="number-pad"
              style={styles.noteInput}
            />
          </View>

          {type === 'protected' ? (
            <View style={{ gap: 8 }}>
              <Text style={styles.sectionLabel}>TARGET TABUNGAN (OPSIONAL)</Text>
              <TextInput
                value={targetDigits ? formatDigits(targetDigits) : ''}
                onChangeText={(t) => setTargetDigits(t.replace(/\D/g, ''))}
                placeholder="Contoh: 5.000.000"
                placeholderTextColor={c.textMuted}
                keyboardType="number-pad"
                style={styles.noteInput}
              />
            </View>
          ) : null}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Pressable
            accessibilityRole="button"
            onPress={handleSave}
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.primaryBtnText}>Buat Kantong</Text>
          </Pressable>
        </View>
    </AppSheet>
  );
}
