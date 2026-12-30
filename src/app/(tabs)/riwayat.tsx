import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { AppSheet } from '@/components/app-sheet';
import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import type { Transaction } from '@/services/interfaces/types';
import { createRiwayatStyles } from '@/style/riwayat.style';
import { createSheetStyles } from '@/style/sheet.style';
import { formatDateGroupLabel, formatSignedRupiah } from '@/utils/format';

type ListRow =
  | { kind: 'header'; key: string; dateKey: string; net: number }
  | { kind: 'tx'; key: string; tx: Transaction; showDivider: boolean };

type TypeFilter = 'all' | 'expense' | 'income' | 'pocket_transfer';

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'Semua jenis' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'pocket_transfer', label: 'Pindah kantong' },
];

export default function RiwayatScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createRiwayatStyles(c), [c]);
  const sheetStyles = useMemo(() => createSheetStyles(c), [c]);
  const { pockets, transactions } = useJagaSaku();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [pocketFilter, setPocketFilter] = useState<string>('all');
  const [pocketSheetOpen, setPocketSheetOpen] = useState(false);
  const [typeSheetOpen, setTypeSheetOpen] = useState(false);

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (pocketFilter !== 'all' && t.pocketId !== pocketFilter && t.toPocketId !== pocketFilter) {
          return false;
        }
        return true;
      }),
    [pocketFilter, transactions, typeFilter]
  );

  const rows = useMemo<ListRow[]>(() => {
    const byDate = new Map<string, Transaction[]>();
    for (const tx of filtered) {
      const list = byDate.get(tx.dateKey) ?? [];
      list.push(tx);
      byDate.set(tx.dateKey, list);
    }
    const keys = [...byDate.keys()].sort((a, b) => (a < b ? 1 : -1));
    const out: ListRow[] = [];
    for (const dateKey of keys) {
      const items = byDate.get(dateKey) ?? [];
      const net = items.reduce((acc, t) => {
        if (t.type === 'income') return acc + t.amountInt;
        if (t.type === 'expense') return acc - t.amountInt;
        return acc;
      }, 0);
      out.push({ kind: 'header', key: `hdr-${dateKey}`, dateKey, net });
      items.forEach((tx, idx) => {
        out.push({ kind: 'tx', key: tx.id, tx, showDivider: idx < items.length - 1 });
      });
    }
    return out;
  }, [filtered]);

  const activeTypeLabel =
    typeFilter === 'all'
      ? 'Jenis'
      : TYPE_OPTIONS.find((o) => o.value === typeFilter)?.label ?? 'Jenis';

  const activePocketLabel =
    pocketFilter === 'all'
      ? 'Kantong'
      : pockets.find((p) => p.id === pocketFilter)?.name ?? 'Kantong';

  const pocketOptions = useMemo(
    () => [{ id: 'all', name: 'Semua kantong' }, ...pockets.map((p) => ({ id: p.id, name: p.name }))],
    [pockets]
  );

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat</Text>
        <View style={styles.iconCircle}>
          <AppIcon android="search" ios="magnifyingglass" size={20} color={c.text} />
        </View>
      </View>

      <View style={styles.filterRow}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setTypeFilter('all');
            setPocketFilter('all');
          }}
          style={[
            styles.filterPill,
            typeFilter === 'all' && pocketFilter === 'all' && styles.filterPillActive,
          ]}>
          <Text
            style={[
              styles.filterText,
              typeFilter === 'all' && pocketFilter === 'all' && styles.filterTextActive,
            ]}>
            Semua
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setPocketSheetOpen(true)}
          style={[styles.filterPill, pocketFilter !== 'all' && styles.filterPillActive]}>
          <Text style={[styles.filterText, pocketFilter !== 'all' && styles.filterTextActive]}>
            {activePocketLabel}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setTypeSheetOpen(true)}
          style={[styles.filterPill, typeFilter !== 'all' && styles.filterPillActive]}>
          <Text style={[styles.filterText, typeFilter !== 'all' && styles.filterTextActive]}>
            {activeTypeLabel}
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Belum ada transaksi cocok</Text>
            <Text style={styles.emptySub}>
              Ubah filter di atas atau catat transaksi baru dari tab AI atau Saldo.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.kind === 'header') {
            return (
              <View style={styles.dateStrip}>
                <Text style={styles.dateText}>{formatDateGroupLabel(item.dateKey)}</Text>
                <Text style={[styles.netText, item.net > 0 && styles.netTextPositive]}>
                  {item.net === 0
                    ? 'Rp0'
                    : formatSignedRupiah(item.net, item.net > 0 ? 'income' : 'expense')}
                </Text>
              </View>
            );
          }

          const { tx, showDivider } = item;
          const pocket = pockets.find((p) => p.id === tx.pocketId);
          const isIncome = tx.type === 'income';
          const isTransfer =
            tx.type === 'pocket_transfer' || tx.type === 'account_transfer' || tx.type === 'adjustment';
          const iconName = isIncome
            ? 'payments'
            : tx.type === 'adjustment'
              ? 'equalizer'
              : isTransfer
                ? 'swap_horiz'
                : pocket?.icon ?? 'wallet';
          const iconColor = isIncome
            ? c.success
            : isTransfer
              ? c.textMuted
              : pocket?.icon === 'restaurant'
                ? c.categoryFood
                : c.categoryTransport;

          const sourceLabel =
            tx.source === 'ai'
              ? 'AI draft'
              : tx.source === 'ocr'
                ? 'Scan OCR'
                : tx.source === 'reconcile'
                  ? 'Rekonsiliasi'
                  : 'Manual';

          return (
            <View>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.txRow, pressed && styles.txRowPressed]}>
                <View style={styles.txLeft}>
                  <AppIcon android={iconName} ios="list.bullet" size={21} color={iconColor} />
                  <View style={styles.txTextWrap}>
                    <Text numberOfLines={1} style={styles.txTitle}>
                      {tx.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.txSub}>
                      {pocket?.name ?? 'Utama'} · {sourceLabel}
                    </Text>
                  </View>
                </View>
                <Text
                  selectable
                  style={[
                    styles.txAmount,
                    isIncome && styles.txAmountIncome,
                    isTransfer && styles.txAmountMuted,
                  ]}>
                  {isIncome
                    ? formatSignedRupiah(tx.amountInt, 'income')
                    : tx.type === 'expense' || tx.type === 'adjustment'
                      ? formatSignedRupiah(tx.amountInt, 'expense')
                      : formatSignedRupiah(tx.amountInt, 'neutral')}
                </Text>
              </Pressable>
              {showDivider ? <View style={styles.rowDivider} /> : null}
            </View>
          );
        }}
      />

      <AppSheet isPresented={pocketSheetOpen} onDismiss={() => setPocketSheetOpen(false)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Filter Kantong</Text>
          <View style={{ gap: 10 }}>
            {pocketOptions.map((opt) => {
              const selected = pocketFilter === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setPocketFilter(opt.id);
                    setPocketSheetOpen(false);
                  }}
                  style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                  <Text style={sheetStyles.optionTitle}>{opt.name}</Text>
                  <View style={[sheetStyles.radioOuter, selected && sheetStyles.radioOuterSelected]}>
                    {selected ? <View style={sheetStyles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppSheet>

      <AppSheet isPresented={typeSheetOpen} onDismiss={() => setTypeSheetOpen(false)}>
        <View style={sheetStyles.container}>
          <Text style={sheetStyles.title}>Filter Jenis Transaksi</Text>
          <View style={{ gap: 10 }}>
            {TYPE_OPTIONS.map((opt) => {
              const selected = typeFilter === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setTypeFilter(opt.value);
                    setTypeSheetOpen(false);
                  }}
                  style={[sheetStyles.optionRow, selected && sheetStyles.optionRowSelected]}>
                  <Text style={sheetStyles.optionTitle}>{opt.label}</Text>
                  <View style={[sheetStyles.radioOuter, selected && sheetStyles.radioOuterSelected]}>
                    {selected ? <View style={sheetStyles.radioInner} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </AppSheet>
    </SafeAreaView>
  );
}
