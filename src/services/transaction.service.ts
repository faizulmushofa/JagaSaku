import { formatRupiah, todayDateKey } from '@/utils/format';
import { nextId, nowTimeLabel } from '@/utils/id';

import type { JagaSakuState, TransactionResult } from './interfaces/state';
import type { NewTransactionInput, Transaction } from './interfaces/types';

export function applyTransaction(
  state: JagaSakuState,
  input: NewTransactionInput
): TransactionResult {
  const amount = Math.trunc(input.amountInt);
  if (amount <= 0) {
    return { state, ok: false, error: 'Nominal harus lebih dari Rp0.' };
  }

  const defaultAccId = state.accounts[0]?.id ?? 'acc-main';
  const now = new Date().toISOString();
  let accounts = state.accounts;
  let pockets = state.pockets;

  if (input.type === 'pocket_transfer') {
    if (!input.toPocketId || input.toPocketId === input.pocketId) {
      return { state, ok: false, error: 'Pilih kantong tujuan yang berbeda.' };
    }
    pockets = state.pockets.map((p) => {
      if (p.id === input.pocketId) return { ...p, balanceInt: p.balanceInt - amount };
      if (p.id === input.toPocketId) return { ...p, balanceInt: p.balanceInt + amount };
      return p;
    });
  } else if (input.type === 'income') {
    accounts = state.accounts.map((a) =>
      a.id === defaultAccId ? { ...a, balanceInt: a.balanceInt + amount, updatedAt: now } : a
    );
    pockets = state.pockets.map((p) =>
      p.id === input.pocketId ? { ...p, balanceInt: p.balanceInt + amount } : p
    );
  } else {
    accounts = state.accounts.map((a) =>
      a.id === defaultAccId ? { ...a, balanceInt: a.balanceInt - amount, updatedAt: now } : a
    );
    pockets = state.pockets.map((p) =>
      p.id === input.pocketId ? { ...p, balanceInt: p.balanceInt - amount } : p
    );
  }

  const tx: Transaction = {
    id: nextId('tx'),
    type: input.type,
    amountInt: amount,
    accountId: defaultAccId,
    pocketId: input.pocketId,
    toPocketId: input.toPocketId,
    title:
      input.title.trim() ||
      (input.type === 'income'
        ? 'Pemasukan'
        : input.type === 'pocket_transfer'
          ? 'Pindah Kantong'
          : 'Pengeluaran'),
    note: input.note?.trim() || undefined,
    source: input.source,
    dateKey: input.dateKey ?? todayDateKey(),
    occurredAt: now,
  };

  const affected = pockets.find((p) => p.id === input.pocketId);
  const deficitPocketId =
    input.type === 'expense' && affected && affected.balanceInt < 0 ? affected.id : undefined;

  return {
    ok: true,
    deficitPocketId,
    state: {
      ...state,
      accounts,
      pockets,
      transactions: [tx, ...state.transactions],
      auditLogs: [
        {
          id: nextId('aud'),
          entityType: 'transaction',
          entityId: tx.id,
          action: 'create',
          summary: `${tx.title} ${formatRupiah(tx.amountInt)}`,
          createdAt: now,
        },
        ...state.auditLogs,
      ],
      lastUpdatedLabel: nowTimeLabel(),
    },
  };
}

export function applyPocketTransfer(
  state: JagaSakuState,
  fromPocketId: string,
  toPocketId: string,
  amountInt: number,
  note?: string
): TransactionResult {
  const from = state.pockets.find((p) => p.id === fromPocketId);
  const to = state.pockets.find((p) => p.id === toPocketId);
  if (!from || !to) {
    return { state, ok: false, error: 'Kantong tidak ditemukan.' };
  }
  return applyTransaction(state, {
    type: 'pocket_transfer',
    amountInt,
    pocketId: fromPocketId,
    toPocketId,
    title: `${from.name} ke ${to.name}`,
    note: note ?? 'Tutup defisit / pindah alokasi',
    source: 'manual',
  });
}

export function removeTransaction(state: JagaSakuState, txId: string): JagaSakuState {
  const tx = state.transactions.find((t) => t.id === txId);
  if (!tx) return state;

  let accounts = state.accounts;
  let pockets = state.pockets;

  if (tx.type === 'pocket_transfer' && tx.toPocketId) {
    pockets = state.pockets.map((p) => {
      if (p.id === tx.pocketId) return { ...p, balanceInt: p.balanceInt + tx.amountInt };
      if (p.id === tx.toPocketId) return { ...p, balanceInt: p.balanceInt - tx.amountInt };
      return p;
    });
  } else if (tx.type === 'income') {
    accounts = state.accounts.map((a) =>
      a.id === tx.accountId ? { ...a, balanceInt: a.balanceInt - tx.amountInt } : a
    );
    pockets = state.pockets.map((p) =>
      p.id === tx.pocketId ? { ...p, balanceInt: p.balanceInt - tx.amountInt } : p
    );
  } else if (tx.type === 'expense') {
    accounts = state.accounts.map((a) =>
      a.id === tx.accountId ? { ...a, balanceInt: a.balanceInt + tx.amountInt } : a
    );
    pockets = state.pockets.map((p) =>
      p.id === tx.pocketId ? { ...p, balanceInt: p.balanceInt + tx.amountInt } : p
    );
  }

  return {
    ...state,
    accounts,
    pockets,
    transactions: state.transactions.filter((t) => t.id !== txId),
    auditLogs: [
      {
        id: nextId('aud'),
        entityType: 'transaction',
        entityId: tx.id,
        action: 'delete',
        summary: `Hapus ${tx.title} ${formatRupiah(tx.amountInt)}`,
        createdAt: new Date().toISOString(),
      },
      ...state.auditLogs,
    ],
    lastUpdatedLabel: nowTimeLabel(),
  };
}
