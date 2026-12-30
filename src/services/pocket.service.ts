import { formatRupiah, todayDateKey } from '@/utils/format';
import { nextId, nowTimeLabel } from '@/utils/id';

import type { JagaSakuState } from './interfaces/state';
import type { NewPocketInput, Pocket, Transaction } from './interfaces/types';

export type PocketResult = {
  state: JagaSakuState;
  ok: boolean;
  error?: string;
  pocketId?: string;
};

export function createPocketInState(
  state: JagaSakuState,
  input: NewPocketInput
): PocketResult {
  const name = input.name.trim();
  if (name.length < 2) {
    return { state, ok: false, error: 'Nama kantong minimal 2 karakter.' };
  }
  const duplicate = state.pockets.some(
    (p) => p.name.trim().toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return { state, ok: false, error: `Kantong "${name}" sudah ada.` };
  }

  const initialAlloc = Math.max(0, Math.trunc(input.initialAllocationInt ?? 0));
  const unalloc = state.pockets.find((p) => p.type === 'unallocated');
  if (initialAlloc > 0 && (!unalloc || initialAlloc > unalloc.balanceInt)) {
    return {
      state,
      ok: false,
      error: `Alokasi awal melebihi Belum Dialokasikan (${formatRupiah(unalloc?.balanceInt ?? 0)}).`,
    };
  }

  const targetInt =
    input.type === 'protected' && input.targetInt && input.targetInt > 0
      ? Math.trunc(input.targetInt)
      : undefined;

  const pocketId = nextId('pk');
  const newPocket: Pocket = {
    id: pocketId,
    name,
    type: input.type,
    balanceInt: initialAlloc,
    allocatedInt: initialAlloc > 0 ? initialAlloc : undefined,
    targetInt,
    warnPct: state.settings.warnPct,
    criticalPct: state.settings.criticalPct,
    icon: input.icon ?? (input.type === 'protected' ? 'savings' : 'wallet'),
  };

  const now = new Date().toISOString();
  const pockets = [
    ...state.pockets.map((p) =>
      p.type === 'unallocated' && initialAlloc > 0
        ? { ...p, balanceInt: p.balanceInt - initialAlloc }
        : p
    ),
    newPocket,
  ];

  const transactions: Transaction[] =
    initialAlloc > 0 && unalloc
      ? [
          {
            id: nextId('tx'),
            type: 'pocket_transfer',
            amountInt: initialAlloc,
            accountId: state.accounts[0]?.id ?? 'acc-main',
            pocketId: unalloc.id,
            toPocketId: pocketId,
            title: `Alokasi awal ke ${name}`,
            source: 'manual',
            dateKey: todayDateKey(),
            occurredAt: now,
          },
          ...state.transactions,
        ]
      : state.transactions;

  return {
    ok: true,
    pocketId,
    state: {
      ...state,
      pockets,
      transactions,
      auditLogs: [
        {
          id: nextId('aud'),
          entityType: 'pocket',
          entityId: pocketId,
          action: 'create',
          summary: `Buat kantong ${name} (${input.type === 'protected' ? 'Dilindungi' : 'Belanja'})`,
          createdAt: now,
        },
        ...state.auditLogs,
      ],
      lastUpdatedLabel: nowTimeLabel(),
    },
  };
}

export function removePocketFromState(
  state: JagaSakuState,
  pocketId: string
): PocketResult {
  const target = state.pockets.find((p) => p.id === pocketId);
  if (!target) return { state, ok: false, error: 'Kantong tidak ditemukan.' };
  if (target.type === 'unallocated') {
    return { state, ok: false, error: 'Kantong Belum Dialokasikan tidak bisa dihapus.' };
  }

  const returnBalance = target.balanceInt;
  const now = new Date().toISOString();

  const pockets = state.pockets
    .filter((p) => p.id !== pocketId)
    .map((p) =>
      p.type === 'unallocated' ? { ...p, balanceInt: p.balanceInt + returnBalance } : p
    );

  return {
    ok: true,
    pocketId,
    state: {
      ...state,
      pockets,
      auditLogs: [
        {
          id: nextId('aud'),
          entityType: 'pocket',
          entityId: pocketId,
          action: 'delete',
          summary: `Hapus kantong ${target.name} (sisa ${formatRupiah(returnBalance)} kembali ke Belum Dialokasikan)`,
          createdAt: now,
        },
        ...state.auditLogs,
      ],
      lastUpdatedLabel: nowTimeLabel(),
    },
  };
}
