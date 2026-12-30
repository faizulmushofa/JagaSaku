import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AllocateSheet } from '@/components/allocate-sheet';
import { AppIcon } from '@/components/app-icon';
import { CreatePocketSheet } from '@/components/create-pocket-sheet';
import { DeficitSheet } from '@/components/deficit-sheet';
import { ManualEntrySheet } from '@/components/manual-entry-sheet';
import { ReconcileSheet } from '@/components/reconcile-sheet';
import { SpendingLineChart } from '@/components/spending-line-chart';
import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useJagaSaku } from '@/hooks/use-jagasaku';
import { buildSpendingChartData, type ChartPeriod } from '@/services/balance.service';
import { createSaldoStyles } from '@/style/saldo.style';
import { formatCompactRupiah, formatRupiah } from '@/utils/format';

export default function SaldoScreen() {
  const c = getPalette(useColorScheme());
  const styles = useMemo(() => createSaldoStyles(c), [c]);
  const { pockets, transactions, summary, settings } = useJagaSaku();
  const mask = (val: number) => (settings.hideBalance ? 'Rp••••••' : formatRupiah(val));

  const [period, setPeriod] = useState<ChartPeriod>('Mingguan');
  const chartData = useMemo(
    () => buildSpendingChartData(transactions, pockets, period),
    [transactions, pockets, period]
  );
  const [manualOpen, setManualOpen] = useState(false);
  const [manualMode, setManualMode] = useState<'income' | 'expense'>('expense');
  const [selectedPocketId, setSelectedPocketId] = useState<string | undefined>(undefined);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [createPocketOpen, setCreatePocketOpen] = useState(false);
  const [reconcileOpen, setReconcileOpen] = useState(false);
  const [deficitPocketId, setDeficitPocketId] = useState<string | null>(null);

  const visiblePockets = useMemo(
    () => pockets.filter((p) => p.type !== 'unallocated'),
    [pockets]
  );

  const openEntry = (mode: 'income' | 'expense', pocketId?: string) => {
    setManualMode(mode);
    setSelectedPocketId(pocketId);
    setManualOpen(true);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saldo</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cek peringatan"
          onPress={() => {
            if (summary.deficitPocket) setDeficitPocketId(summary.deficitPocket.id);
          }}
          style={({ pressed }) => [styles.iconCircle, pressed && { opacity: 0.75 }]}>
          <AppIcon android="notifications" ios="bell" size={20} color={c.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {summary.deficitPocket ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setDeficitPocketId(summary.deficitPocket!.id)}
            style={({ pressed }) => [styles.bannerCritical, pressed && { opacity: 0.85 }]}>
            <View style={styles.bannerLeft}>
              <AppIcon android="warning" ios="exclamationmark.triangle" size={22} color={c.critical} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.bannerTitleCritical}>
                  Kantong {summary.deficitPocket.name} defisit {formatRupiah(summary.deficitPocket.balanceInt)}
                </Text>
                <Text style={styles.bannerSubCritical}>
                  Ketuk untuk menutup dari kantong lain
                </Text>
              </View>
            </View>
            <AppIcon android="chevron_right" ios="chevron.right" size={16} color={c.critical} />
          </Pressable>
        ) : null}

        <View style={styles.heroCard}>
          <View style={{ gap: 3 }}>
            <Text style={styles.heroLabel}>SALDO</Text>
            <Text selectable style={styles.heroAmount}>
              {mask(summary.totalBalance)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sesuaikan saldo aktual"
              onPress={() => setReconcileOpen(true)}
              style={({ pressed }) => [
                { alignSelf: 'flex-start', paddingVertical: 2 },
                pressed && { opacity: 0.65 },
              ]}>
              <Text style={[styles.heroMeta, { color: c.brandText, fontWeight: '500' }]}>
                Sesuaikan saldo aktual
              </Text>
            </Pressable>
          </View>

          <View style={styles.heroActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => openEntry('income')}
              style={({ pressed }) => [styles.actionBtnIncome, pressed && { opacity: 0.85 }]}>
              <AppIcon android="add" ios="plus" size={18} color={c.textOnInk} />
              <Text style={styles.actionBtnIncomeText}>Masuk</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => openEntry('expense')}
              style={({ pressed }) => [styles.actionBtnExpense, pressed && { backgroundColor: c.canvas }]}>
              <Text style={styles.actionBtnExpenseText}>− Keluar</Text>
            </Pressable>
          </View>

          <SpendingLineChart
            current={chartData.current}
            previous={chartData.previous}
            budgetLabel={`Batas ${mask(chartData.budgetCapInt)}`}
            budgetYRatio={chartData.budgetYRatio}
            emptyLabel={chartData.totalCurrentInt === 0 ? 'Belum ada pengeluaran' : undefined}
            xLabels={chartData.xLabels}
          />

          <View style={styles.periodRow}>
            {(['Harian', 'Mingguan', 'Bulanan'] as const).map((p) => {
              const active = period === p;
              return (
                <Pressable
                  key={p}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setPeriod(p)}
                  style={[styles.periodPill, active && styles.periodPillActive]}>
                  <Text style={[styles.periodText, active && styles.periodTextActive]}>{p}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.splitRow}>
            <View style={styles.splitCol}>
              <Text style={styles.splitLabel}>Siap Pakai</Text>
              <Text selectable style={[styles.splitVal, styles.splitValBrand]}>
                {mask(summary.spendableBalance)}
              </Text>
            </View>
            <View style={styles.splitCol}>
              <Text style={styles.splitLabel}>Terlindungi</Text>
              <Text selectable style={styles.splitVal}>
                {mask(summary.protectedBalance)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (summary.unallocatedBalance > 0) setAllocateOpen(true);
              }}
              style={({ pressed }) => [styles.splitCol, pressed && { opacity: 0.7 }]}>
              <Text style={styles.splitLabel}>Belum Dibagi</Text>
              <Text selectable style={[styles.splitVal, styles.splitValSuccess]}>
                {mask(summary.unallocatedBalance)}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>KANTONG AKTIF</Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setAllocateOpen(true)}
              style={({ pressed }) => pressed && { opacity: 0.7 }}>
              <Text style={styles.sectionAction}>Bagi</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setCreatePocketOpen(true)}
              style={({ pressed }) => pressed && { opacity: 0.7 }}>
              <Text style={styles.sectionAction}>+ Tambah</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.pocketCard}>
          {visiblePockets.map((p, idx) => {
            const isDeficit = p.balanceInt < 0;
            const denom = p.targetInt ?? p.allocatedInt ?? Math.max(1, p.balanceInt);
            const ratio = isDeficit ? 1 : Math.min(1, Math.max(0.06, p.balanceInt / denom));
            const usedPct =
              p.type === 'spending' && p.allocatedInt && p.allocatedInt > 0
                ? ((p.allocatedInt - p.balanceInt) / p.allocatedInt) * 100
                : 0;
            const isWarn = !isDeficit && usedPct >= settings.warnPct;
            const sub = isDeficit
              ? 'Defisit · Ketuk untuk tutup'
              : p.type === 'protected'
                ? p.targetInt
                  ? `Terlindungi · Target ${formatCompactRupiah(p.targetInt)}`
                  : 'Terlindungi · Wajib'
                : isWarn
                  ? `Waspada (${Math.round(usedPct)}% terpakai)`
                  : p.durationDays
                    ? `Belanja · ${formatCompactRupiah(Math.floor(p.balanceInt / p.durationDays))}/hari`
                    : 'Belanja · Aman';
            const fillColor = isDeficit
              ? c.criticalAccent
              : isWarn
                ? c.warningAccent
                : p.type === 'protected'
                  ? p.targetInt
                    ? c.success
                    : c.ink
                  : c.brand;
            const trackColor = isDeficit
              ? c.criticalTint
              : isWarn
                ? c.warningTint
                : p.type === 'protected'
                  ? p.targetInt
                    ? c.successTint
                    : c.subtle
                  : c.brandTint;

            return (
              <View key={p.id}>
                {idx > 0 ? <View style={styles.rowDivider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (isDeficit) setDeficitPocketId(p.id);
                    else openEntry('expense', p.id);
                  }}
                  style={({ pressed }) => [styles.pocketRow, pressed && { backgroundColor: c.canvas }]}>
                  <View style={styles.pocketTop}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.pocketName}>{p.name}</Text>
                      <Text style={[styles.pocketSub, isDeficit && styles.pocketSubCritical]}>
                        {sub}
                      </Text>
                    </View>
                    <Text selectable style={[styles.pocketAmount, isDeficit && styles.pocketAmountCritical]}>
                      {mask(p.balanceInt)}
                    </Text>
                  </View>
                  <View style={[styles.progressTrack, { backgroundColor: trackColor }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${Math.round(ratio * 100)}%`, backgroundColor: fillColor },
                      ]}
                    />
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <ManualEntrySheet
        isPresented={manualOpen}
        initialMode={manualMode}
        defaultPocketId={selectedPocketId}
        onDismiss={() => setManualOpen(false)}
        onDeficitTriggered={(pid) => setDeficitPocketId(pid)}
      />
      <AllocateSheet isPresented={allocateOpen} onDismiss={() => setAllocateOpen(false)} />
      <CreatePocketSheet isPresented={createPocketOpen} onDismiss={() => setCreatePocketOpen(false)} />
      <ReconcileSheet isPresented={reconcileOpen} onDismiss={() => setReconcileOpen(false)} />
      <DeficitSheet
        isPresented={!!deficitPocketId}
        deficitPocketId={deficitPocketId}
        onDismiss={() => setDeficitPocketId(null)}
      />
    </SafeAreaView>
  );
}
