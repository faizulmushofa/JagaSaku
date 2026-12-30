import { AppSheet } from './app-sheet';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatRupiah } from '@/utils/format';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createSheetStyles } from '@/style/sheet.style';

export function DeficitSheet({
  isPresented,
  deficitPocketId,
  onDismiss,
}: {
  isPresented: boolean;
  deficitPocketId: string | null;
  onDismiss: () => void;
}) {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSheetStyles(c), [c]);
  const { pockets, transferBetweenPockets } = useJagaSaku();

  const deficitPocket = pockets.find((p) => p.id === deficitPocketId) ?? null;
  const deficitAmount = deficitPocket ? Math.max(0, -deficitPocket.balanceInt) : 0;

  // Ordered per PRD v1.1: Unallocated first, then spending, then protected (with warning)
  const sources = useMemo(() => {
    const rank = { unallocated: 0, spending: 1, protected: 2 } as const;
    return pockets
      .filter((p) => p.id !== deficitPocketId && p.balanceInt > 0)
      .sort((a, b) => rank[a.type] - rank[b.type]);
  }, [deficitPocketId, pockets]);

  const [sourceId, setSourceId] = useState<string>('');

  useEffect(() => {
    if (isPresented && sources.length > 0) {
      setSourceId(sources[0].id);
    }
  }, [isPresented, sources]);

  const handleConfirm = () => {
    if (!deficitPocket || !sourceId || deficitAmount <= 0) return;
    transferBetweenPockets(sourceId, deficitPocket.id, deficitAmount, `Tutup defisit ${deficitPocket.name}`);
    onDismiss();
  };

  return (
    <AppSheet
      isPresented={isPresented && !!deficitPocket && deficitAmount > 0}
      onDismiss={onDismiss}>
        <View style={styles.container}>
          <View style={{ gap: 4 }}>
            <Text style={styles.title}>Tutup defisit {formatRupiah(deficitAmount)}</Text>
            <Text style={styles.subtitle}>
              Transaksi tetap tersimpan. Pilih kantong sumber untuk menutup minus di{' '}
              {deficitPocket?.name ?? 'kantong ini'}:
            </Text>
          </View>

          <View style={{ gap: 10 }}>
            {sources.map((s) => {
              const sel = s.id === sourceId;
              const isProtected = s.type === 'protected';
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  onPress={() => setSourceId(s.id)}
                  style={[
                    styles.optionRow,
                    sel && styles.optionRowSelected,
                    !sel && isProtected && styles.optionRowWarning,
                  ]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.optionTitle}>{s.name}</Text>
                    <Text
                      style={[
                        styles.optionSub,
                        sel && !isProtected && styles.optionSubBrand,
                        isProtected && styles.optionSubWarn,
                      ]}>
                      {isProtected
                        ? `Dilindungi · ${formatRupiah(s.balanceInt)} (perlu konfirmasi)`
                        : s.type === 'unallocated'
                          ? `Tersedia ${formatRupiah(s.balanceInt)} · Disarankan`
                          : `Tersedia ${formatRupiah(s.balanceInt)} · Belanja`}
                    </Text>
                  </View>
                  <View style={[styles.radioOuter, sel && styles.radioOuterSelected]}>
                    {sel ? <View style={styles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleConfirm}
            style={({ pressed }) => [styles.inkBtn, pressed && { opacity: 0.85 }]}>
            <Text style={styles.primaryBtnText}>
              Pindahkan {formatRupiah(deficitAmount)} ke {deficitPocket?.name ?? ''}
            </Text>
          </Pressable>

          <Pressable accessibilityRole="button" onPress={onDismiss} style={styles.ghostBtn}>
            <Text style={styles.ghostBtnText}>Biarkan minus dulu</Text>
          </Pressable>
        </View>
    </AppSheet>
  );
}
