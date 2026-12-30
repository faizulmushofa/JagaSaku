import { formatRupiah, todayDateKey } from '@/utils/format';
import { nextId, nowTimeLabel } from '@/utils/id';

import type { JagaSakuState } from './interfaces/state';
import type { Account, BalancesSummary, Pocket, Transaction } from './interfaces/types';

export type ChartPeriod = 'Harian' | 'Mingguan' | 'Bulanan';

export type ChartPoint = {
  xRatio: number;
  yRatio: number;
};

export type SpendingChartData = {
  current: ChartPoint[];
  previous: ChartPoint[];
  xLabels: string[];
  budgetCapInt: number;
  budgetYRatio: number;
  totalCurrentInt: number;
  hasPreviousData: boolean;
};

const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function monthKeyOf(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function buildSpendingChartData(
  transactions: Transaction[],
  pockets: Pocket[],
  period: ChartPeriod,
  now: Date = new Date()
): SpendingChartData {
  const budgetCapInt = pockets
    .filter((p) => p.type === 'spending')
    .reduce((sum, p) => sum + (p.allocatedInt ?? Math.max(0, p.balanceInt)), 0);

  const byDate = new Map<string, number>();
  const byMonth = new Map<string, number>();
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    byDate.set(tx.dateKey, (byDate.get(tx.dateKey) ?? 0) + tx.amountInt);
    const mKey = tx.dateKey.slice(0, 7);
    byMonth.set(mKey, (byMonth.get(mKey) ?? 0) + tx.amountInt);
  }

  let curRaw: { xRatio: number; value: number }[] = [];
  let prevRaw: { xRatio: number; value: number }[] = [];
  let xLabels: string[] = [];

  if (period === 'Harian') {
    let curSum = 0;
    let prevSum = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
      const pd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (13 - i));
      curSum += byDate.get(dateKeyOf(d)) ?? 0;
      prevSum += byDate.get(dateKeyOf(pd)) ?? 0;
      const xRatio = i / 6;
      curRaw.push({ xRatio, value: curSum });
      prevRaw.push({ xRatio, value: prevSum });
      xLabels.push(DAY_LABELS[d.getDay()]);
    }
  } else if (period === 'Mingguan') {
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayDay = Math.min(now.getDate(), daysInMonth);
    const prevDate = new Date(year, month - 1, 1);
    const prevYear = prevDate.getFullYear();
    const prevMonth = prevDate.getMonth();
    const daysInPrev = new Date(prevYear, prevMonth + 1, 0).getDate();

    let curSum = 0;
    for (let day = 1; day <= todayDay; day++) {
      curSum += byDate.get(dateKeyOf(new Date(year, month, day))) ?? 0;
      curRaw.push({
        xRatio: daysInMonth > 1 ? (day - 1) / (daysInMonth - 1) : 1,
        value: curSum,
      });
    }
    let prevSum = 0;
    for (let day = 1; day <= daysInPrev; day++) {
      prevSum += byDate.get(dateKeyOf(new Date(prevYear, prevMonth, day))) ?? 0;
      prevRaw.push({
        xRatio: daysInPrev > 1 ? (day - 1) / (daysInPrev - 1) : 1,
        value: prevSum,
      });
    }
    xLabels = ['01', '08', '15', '22', String(daysInMonth).padStart(2, '0')];
  } else {
    for (let i = 0; i < 5; i++) {
      const m = new Date(now.getFullYear(), now.getMonth() - (4 - i), 1);
      const pm = new Date(now.getFullYear() - 1, now.getMonth() - (4 - i), 1);
      const xRatio = i / 4;
      curRaw.push({ xRatio, value: byMonth.get(monthKeyOf(m.getFullYear(), m.getMonth())) ?? 0 });
      prevRaw.push({ xRatio, value: byMonth.get(monthKeyOf(pm.getFullYear(), pm.getMonth())) ?? 0 });
      xLabels.push(MONTH_LABELS[m.getMonth()]);
    }
  }

  const maxCur = curRaw.reduce((m, p) => Math.max(m, p.value), 0);
  const maxPrev = prevRaw.reduce((m, p) => Math.max(m, p.value), 0);
  const hasPreviousData = maxPrev > 0;
  const maxData = Math.max(maxCur, hasPreviousData ? maxPrev : 0);
  const scaleMax =
    maxData > budgetCapInt && maxData > 0
      ? maxData * 1.1
      : Math.max(budgetCapInt, maxData, 1);

  const totalCurrentInt =
    period === 'Bulanan'
      ? curRaw.reduce((s, p) => s + p.value, 0)
      : curRaw[curRaw.length - 1]?.value ?? 0;

  return {
    current: curRaw.map((p) => ({ xRatio: p.xRatio, yRatio: Math.min(1, p.value / scaleMax) })),
    previous: hasPreviousData
      ? prevRaw.map((p) => ({ xRatio: p.xRatio, yRatio: Math.min(1, p.value / scaleMax) }))
      : [],
    xLabels,
    budgetCapInt,
    budgetYRatio: budgetCapInt > 0 ? Math.min(1, Math.max(0.08, budgetCapInt / scaleMax)) : 0,
    totalCurrentInt,
    hasPreviousData,
  };
}

export function computeBalances(accounts: Account[], pockets: Pocket[]): BalancesSummary {
  const totalBalance = accounts.reduce((sum, a) => sum + a.balanceInt, 0);
  const spendableBalance = pockets
    .filter((p) => p.type === 'spending')
    .reduce((sum, p) => sum + p.balanceInt, 0);
  const unallocatedBalance = pockets
    .filter((p) => p.type === 'unallocated')
    .reduce((sum, p) => sum + p.balanceInt, 0);
  const protectedBalance = pockets
    .filter((p) => p.type === 'protected')
    .reduce((sum, p) => sum + p.balanceInt, 0);
  const deficitPocket = pockets.find((p) => p.balanceInt < 0) ?? null;

  return {
    totalBalance,
    spendableBalance,
    unallocatedBalance,
    protectedBalance,
    deficitPocket,
  };
}

export function reconcileBalanceState(
  state: JagaSakuState,
  actualTotalInt: number,
  pocketId: string
): { state: JagaSakuState; ok: boolean; diffInt: number; error?: string } {
  const safeActual = Math.trunc(actualTotalInt);
  if (safeActual < 0) {
    return { state, ok: false, diffInt: 0, error: 'Saldo aktual tidak boleh minus.' };
  }

  const currentTotal = state.accounts.reduce((sum, a) => sum + a.balanceInt, 0);
  const diffInt = safeActual - currentTotal;
  if (diffInt === 0) return { state, ok: true, diffInt: 0 };

  const defaultAccId = state.accounts[0]?.id ?? 'acc-main';
  const now = new Date().toISOString();
  const tx: Transaction = {
    id: nextId('tx'),
    type: 'adjustment',
    amountInt: Math.abs(diffInt),
    accountId: defaultAccId,
    pocketId,
    title: 'Penyesuaian saldo aktual',
    note: diffInt > 0 ? 'Koreksi naik' : 'Selisih belum tercatat',
    source: 'reconcile',
    dateKey: todayDateKey(),
    occurredAt: now,
  };

  return {
    ok: true,
    diffInt,
    state: {
      ...state,
      accounts: state.accounts.map((a) =>
        a.id === defaultAccId ? { ...a, balanceInt: a.balanceInt + diffInt, updatedAt: now } : a
      ),
      pockets: state.pockets.map((p) =>
        p.id === pocketId ? { ...p, balanceInt: p.balanceInt + diffInt } : p
      ),
      transactions: [tx, ...state.transactions],
      auditLogs: [
        {
          id: nextId('aud'),
          entityType: 'account',
          entityId: defaultAccId,
          action: 'update',
          summary: `Rekonsiliasi saldo ${diffInt > 0 ? '+' : ''}${formatRupiah(diffInt)}`,
          createdAt: now,
        },
        ...state.auditLogs,
      ],
      lastUpdatedLabel: nowTimeLabel(),
    },
  };
}

export function resetWithInitialBalanceState(
  state: JagaSakuState,
  totalBalanceInt: number
): JagaSakuState {
  const safe = Math.max(0, Math.trunc(totalBalanceInt));
  const now = new Date().toISOString();

  return {
    ...state,
    accounts: [
      { id: 'acc-main', name: 'Saldo Utama', balanceInt: safe, isDefault: true, updatedAt: now },
    ],
    pockets: [
      { id: 'pk-unallocated', name: 'Belum Dialokasikan', type: 'unallocated', balanceInt: safe, warnPct: 75, criticalPct: 100, icon: 'wallet' },
    ],
    transactions:
      safe > 0
        ? [
            {
              id: nextId('tx'),
              type: 'income',
              amountInt: safe,
              accountId: 'acc-main',
              pocketId: 'pk-unallocated',
              title: 'Saldo awal',
              source: 'manual',
              dateKey: todayDateKey(),
              occurredAt: now,
            },
          ]
        : [],
    messages: [
      {
        id: nextId('msg'),
        role: 'assistant',
        text: `Saldo awal ${formatRupiah(safe)} masuk ke Belum Dialokasikan. Ketik "bagi" untuk saran pembagian kantong, atau catat transaksi pertamamu.`,
        createdAt: now,
      },
    ],
    lastUpdatedLabel: nowTimeLabel(),
  };
}
