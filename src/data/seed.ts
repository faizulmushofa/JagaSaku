import type { JagaSakuState } from '@/services/interfaces/state';

function shiftDays(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// shortcut: in-memory seed data until Supabase persistence is wired.
export function createInitialState(): JagaSakuState {
  const now = new Date().toISOString();
  const initialMessages = [
    {
      id: 'msg-1',
      role: 'assistant' as const,
      text: 'Total uangmu Rp464.000 (Rp286.500 siap pakai, Rp130.000 terlindungi, Rp47.500 belum dialokasikan). Mau catat pengeluaran atau diskusi rencana belanja?',
      createdAt: now,
    },
  ];

  return {
    accounts: [
      {
        id: 'acc-main',
        name: 'Saldo Utama',
        balanceInt: 464_000,
        isDefault: true,
        updatedAt: now,
      },
    ],
    pockets: [
      { id: 'pk-unallocated', name: 'Belum dialokasikan', type: 'unallocated', balanceInt: 47_500, warnPct: 75, criticalPct: 100, icon: 'wallet' },
      { id: 'pk-makan', name: 'Makan', type: 'spending', balanceInt: 250_000, allocatedInt: 250_000, durationDays: 14, warnPct: 75, criticalPct: 100, icon: 'restaurant' },
      { id: 'pk-bensin', name: 'Bensin', type: 'spending', balanceInt: 12_000, allocatedInt: 12_000, warnPct: 75, criticalPct: 100, icon: 'local_gas_station' },
      { id: 'pk-laundry', name: 'Laundry', type: 'spending', balanceInt: 24_500, allocatedInt: 24_500, warnPct: 75, criticalPct: 100, icon: 'wallet' },
      { id: 'pk-bri-min', name: 'Saldo minimum BRI', type: 'protected', balanceInt: 50_000, allocatedInt: 50_000, warnPct: 75, criticalPct: 100, icon: 'home' },
      { id: 'pk-darurat', name: 'Dana darurat', type: 'protected', balanceInt: 50_000, allocatedInt: 50_000, warnPct: 75, criticalPct: 100, icon: 'savings' },
      { id: 'pk-cadangan', name: 'Cadangan', type: 'protected', balanceInt: 30_000, allocatedInt: 30_000, warnPct: 75, criticalPct: 100, icon: 'savings' },
    ],
    transactions: [
      {
        id: 'tx-1',
        type: 'income',
        amountInt: 464_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        title: 'Saldo awal',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-2',
        type: 'pocket_transfer',
        amountInt: 250_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-makan',
        title: 'Alokasi ke Makan',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-3',
        type: 'pocket_transfer',
        amountInt: 12_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-bensin',
        title: 'Alokasi ke Bensin',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-4',
        type: 'pocket_transfer',
        amountInt: 24_500,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-laundry',
        title: 'Alokasi ke Laundry',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-5',
        type: 'pocket_transfer',
        amountInt: 50_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-bri-min',
        title: 'Alokasi ke Saldo minimum BRI',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-6',
        type: 'pocket_transfer',
        amountInt: 50_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-darurat',
        title: 'Alokasi ke Dana darurat',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
      {
        id: 'tx-7',
        type: 'pocket_transfer',
        amountInt: 30_000,
        accountId: 'acc-main',
        pocketId: 'pk-unallocated',
        toPocketId: 'pk-cadangan',
        title: 'Alokasi ke Cadangan',
        source: 'manual',
        dateKey: shiftDays(0),
        occurredAt: now,
      },
    ],
    messages: initialMessages,
    chatSessions: [
      {
        id: 'chat-init',
        title: 'Ringkasan saldo Rp464.000',
        messages: initialMessages,
        updatedAt: now,
      },
    ],
    activeSessionId: 'chat-init',
    auditLogs: [],
    settings: {
      warnPct: 75,
      criticalPct: 100,
      quietHours: '22:00–07:00',
      aiTone: 'strict',
      themeMode: 'light',
      hideBalance: false,
    },
    lastUpdatedLabel: '15:26',
  };
}
