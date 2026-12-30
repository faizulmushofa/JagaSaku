import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { createSheetStyles } from '@/style/sheet.style';
import { formatDigits, formatRupiah, parseDigitsToInt } from '@/utils/format';

import { AppIcon } from './app-icon';
import { AppSheet } from './app-sheet';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['000', '0', 'DEL'],
] as const;

export function ManualEntrySheet({
  isPresented,
  onDismiss,
  onDeficitTriggered,
  defaultPocketId,
  initialMode,
}: {
  isPresented: boolean;
  onDismiss: () => void;
  onDeficitTriggered?: (pocketId: string) => void;
  /** When set, the sheet is scoped to this exact pocket (no redundant pocket picker). */
  defaultPocketId?: string;
  initialMode?: 'expense' | 'income' | 'pocket_transfer';
}) {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSheetStyles(c), [c]);
  const { pockets, summary, addTransaction, transferBetweenPockets, deletePocket } = useJagaSaku();

  const scopedPocket = defaultPocketId
    ? pockets.find((p) => p.id === defaultPocketId) ?? null
    : null;
  const isScoped = scopedPocket !== null;

  const [mode, setMode] = useState<'expense' | 'income' | 'pocket_transfer'>('expense');
  const [rawDigits, setRawDigits] = useState('0');
  const [selectedPocketId, setSelectedPocketId] = useState<string>('pk-unallocated');
  const [toPocketId, setToPocketId] = useState<string>('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const unallocId = pockets.find((p) => p.type === 'unallocated')?.id ?? 'pk-unallocated';

  useEffect(() => {
    if (isPresented) {
      setError(null);
      setConfirmDelete(false);
      setRawDigits('0');
      setNote('');
      const nextMode = initialMode ?? 'expense';
      setMode(isScoped && nextMode === 'pocket_transfer' ? 'expense' : nextMode);
      if (defaultPocketId) {
        setSelectedPocketId(defaultPocketId);
      } else if (nextMode === 'income') {
        setSelectedPocketId(unallocId);
      } else {
        setSelectedPocketId(pockets.find((p) => p.type === 'spending')?.id ?? unallocId);
      }
      const otherPocket = pockets.find((p) => p.id !== (defaultPocketId ?? unallocId));
      setToPocketId(otherPocket?.id ?? '');
    }
  }, [defaultPocketId, initialMode, isPresented, isScoped, pockets, unallocId]);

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

  const handleSave = () => {
    if (amountInt <= 0) {
      setError('Masukkan nominal lebih dari Rp0.');
      return;
    }

    // SCOPED TO A POCKET (tapped a pocket row in Saldo)
    if (scopedPocket) {
      if (mode === 'income') {
        // Adding money INTO a pocket pulls directly from Belum Dialokasikan
        if (amountInt > summary.unallocatedBalance) {
          setError(
            `Melebihi saldo Belum Dialokasikan (${formatRupiah(summary.unallocatedBalance)}).`
          );
          return;
        }
        const res = transferBetweenPockets(
          unallocId,
          scopedPocket.id,
          amountInt,
          note.trim() || `Tambah ke ${scopedPocket.name}`
        );
        if (!res.ok) {
          setError(res.error ?? 'Gagal menambah ke kantong.');
          return;
        }
        onDismiss();
        return;
      }

      // Expense directly deducts this exact pocket
      const res = addTransaction({
        type: 'expense',
        amountInt,
        pocketId: scopedPocket.id,
        title: note.trim() || scopedPocket.name,
        source: 'manual',
      });
      if (!res.ok) {
        setError(res.error ?? 'Gagal menyimpan transaksi.');
        return;
      }
      onDismiss();
      if (res.deficitPocketId && onDeficitTriggered) {
        onDeficitTriggered(res.deficitPocketId);
      }
      return;
    }

    // GLOBAL (opened from Hero + Masuk / − Keluar buttons)
    const targetPocket =
      mode === 'income' ? unallocId : selectedPocketId || unallocId;

    const res = addTransaction({
      type: mode,
      amountInt,
      pocketId: targetPocket,
      toPocketId: mode === 'pocket_transfer' ? toPocketId : undefined,
      title:
        note.trim() ||
        (mode === 'income'
          ? 'Pemasukan'
          : mode === 'pocket_transfer'
            ? 'Pindah Kantong'
            : 'Pengeluaran'),
      source: 'manual',
    });

    if (!res.ok) {
      setError(res.error ?? 'Gagal menyimpan transaksi.');
      return;
    }

    onDismiss();
    if (res.deficitPocketId && onDeficitTriggered) {
      onDeficitTriggered(res.deficitPocketId);
    }
  };

  const handleDeletePocket = () => {
    if (!scopedPocket) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    const res = deletePocket(scopedPocket.id);
    if (!res.ok) {
      setError(res.error ?? 'Gagal menghapus kantong.');
      return;
    }
    onDismiss();
  };

  return (
    <AppSheet isPresented={isPresented} onDismiss={onDismiss}>
      <View style={styles.container}>
        {scopedPocket ? (
          <View style={{ gap: 2 }}>
            <Text style={styles.title}>{scopedPocket.name}</Text>
            <Text style={styles.subtitle}>
              Sisa {formatRupiah(scopedPocket.balanceInt)}
              {mode === 'income'
                ? ` · Diambil dari Belum Dialokasikan (${formatRupiah(summary.unallocatedBalance)})`
                : ''}
            </Text>
          </View>
        ) : null}

        <View style={styles.seg}>
          {(isScoped
            ? ([
                ['expense', 'Keluar'],
                ['income', 'Isi dari Belum Dibagi'],
              ] as const)
            : ([
                ['expense', 'Keluar'],
                ['income', 'Masuk'],
                ['pocket_transfer', 'Pindah'],
              ] as const)
          ).map(([val, label]) => {
            const active = mode === val;
            return (
              <Pressable
                key={val}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  setMode(val);
                  setError(null);
                  setConfirmDelete(false);
                }}
                style={[styles.segBtn, active && styles.segBtnActive]}>
                <Text style={[styles.segText, active && styles.segTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.nominalBox}>
          <Text style={styles.nominalLabel}>NOMINAL</Text>
          <View style={styles.nominalRow}>
            <Text style={styles.currency}>Rp</Text>
            <Text selectable style={styles.nominalValue}>
              {formatDigits(rawDigits)}
            </Text>
          </View>
        </View>

        {/* Pocket chips ONLY appear in global Keluar / Pindah mode */}
        {!isScoped && mode === 'income' ? (
          <Text style={styles.subtitle}>
            Pemasukan baru masuk ke Belum Dialokasikan.
          </Text>
        ) : !isScoped ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>
              {mode === 'pocket_transfer' ? 'DARI KANTONG' : 'POTONG DARI KANTONG'}
            </Text>
            <View style={styles.chipRow}>
              {pockets.map((p) => {
                const active = selectedPocketId === p.id;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setSelectedPocketId(p.id)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {p.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {!isScoped && mode === 'pocket_transfer' ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.sectionLabel}>KE KANTONG</Text>
            <View style={styles.chipRow}>
              {pockets
                .filter((p) => p.id !== selectedPocketId)
                .map((p) => {
                  const active = toPocketId === p.id;
                  return (
                    <Pressable
                      key={p.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setToPocketId(p.id)}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {p.name}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>
          </View>
        ) : null}

        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={
            !isScoped && mode === 'income'
              ? 'Sumber pemasukan (mis. Gaji, Freelance)'
              : 'Catatan opsional'
          }
          placeholderTextColor={c.textMuted}
          style={styles.noteInput}
          returnKeyType="done"
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Simpan ${formatRupiah(amountInt)}`}
          onPress={handleSave}
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.primaryBtnText}>
            {amountInt > 0 ? `Simpan ${formatRupiah(amountInt)}` : 'Simpan'}
          </Text>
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

        {scopedPocket && scopedPocket.type !== 'unallocated' ? (
          <Pressable
            accessibilityRole="button"
            onPress={handleDeletePocket}
            style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.7 }]}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: c.critical }}>
              {confirmDelete
                ? `Ketuk lagi: hapus & kembalikan ${formatRupiah(scopedPocket.balanceInt)}`
                : 'Hapus kantong'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </AppSheet>
  );
}
