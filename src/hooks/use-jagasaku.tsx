import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

import {
  computeBalances,
  reconcileBalanceState,
  resetWithInitialBalanceState,
} from '@/services/balance.service';
import { generateGuardianReply } from '@/services/ai.service';
import {
  appendParsedReply,
  appendUserMessage,
  confirmDraftsInState,
  deleteChatSession,
  discardDraftsInState,
  startNewChatSession,
  switchChatSession,
  updateDraftPocketInState,
} from '@/services/chat.service';
import type { JagaSakuState } from '@/services/interfaces/state';
import { createPocketInState, removePocketFromState } from '@/services/pocket.service';
import { setThemePreference } from '@/hooks/use-color-scheme';
import type {
  AiTone,
  BalancesSummary,
  NewPocketInput,
  NewTransactionInput,
  ThemeMode,
} from '@/services/interfaces/types';
import { createInitialState } from '@/data/seed';
import {
  applyPocketTransfer,
  applyTransaction,
  removeTransaction,
} from '@/services/transaction.service';

type JagaSakuContextValue = JagaSakuState & {
  summary: BalancesSummary;
  addTransaction: (input: NewTransactionInput) => {
    ok: boolean;
    error?: string;
    deficitPocketId?: string;
  };
  addPocket: (input: NewPocketInput) => { ok: boolean; error?: string; pocketId?: string };
  deletePocket: (pocketId: string) => { ok: boolean; error?: string };
  transferBetweenPockets: (
    fromPocketId: string,
    toPocketId: string,
    amountInt: number,
    note?: string
  ) => { ok: boolean; error?: string };
  reconcileBalance: (
    actualTotalInt: number,
    pocketId: string
  ) => { ok: boolean; diffInt: number; error?: string };
  resetWithInitialBalance: (totalBalanceInt: number) => void;
  isAiTyping: boolean;
  sendChatMessage: (text: string, attachmentUri?: string) => void;
  updateDraftPocket: (messageId: string, draftId: string, pocketId: string) => void;
  clearChat: () => void;
  selectChatSession: (sessionId: string) => void;
  removeChatSession: (sessionId: string) => void;
  confirmMessageDrafts: (messageId: string) => void;
  discardMessageDrafts: (messageId: string) => void;
  deleteTransaction: (txId: string) => void;
  setAiTone: (tone: AiTone) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setWarnPct: (pct: number) => void;
  toggleHideBalance: () => void;
};

const JagaSakuContext = createContext<JagaSakuContextValue | null>(null);

export function JagaSakuProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<JagaSakuState>(() => createInitialState());
  const [isAiTyping, setIsAiTyping] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const commit = useCallback((next: JagaSakuState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const summary = useMemo(
    () => computeBalances(state.accounts, state.pockets),
    [state.accounts, state.pockets]
  );

  const addTransaction = useCallback(
    (input: NewTransactionInput) => {
      const res = applyTransaction(stateRef.current, input);
      if (res.ok) commit(res.state);
      return { ok: res.ok, error: res.error, deficitPocketId: res.deficitPocketId };
    },
    [commit]
  );

  const addPocket = useCallback(
    (input: NewPocketInput) => {
      const res = createPocketInState(stateRef.current, input);
      if (res.ok) commit(res.state);
      return { ok: res.ok, error: res.error, pocketId: res.pocketId };
    },
    [commit]
  );

  const deletePocket = useCallback(
    (pocketId: string) => {
      const res = removePocketFromState(stateRef.current, pocketId);
      if (res.ok) commit(res.state);
      return { ok: res.ok, error: res.error };
    },
    [commit]
  );

  const transferBetweenPockets = useCallback(
    (fromPocketId: string, toPocketId: string, amountInt: number, note?: string) => {
      const res = applyPocketTransfer(stateRef.current, fromPocketId, toPocketId, amountInt, note);
      if (res.ok) commit(res.state);
      return { ok: res.ok, error: res.error };
    },
    [commit]
  );

  const reconcileBalance = useCallback(
    (actualTotalInt: number, pocketId: string) => {
      const res = reconcileBalanceState(stateRef.current, actualTotalInt, pocketId);
      if (res.ok) commit(res.state);
      return { ok: res.ok, diffInt: res.diffInt, error: res.error };
    },
    [commit]
  );

  const resetWithInitialBalance = useCallback(
    (totalBalanceInt: number) => {
      commit(resetWithInitialBalanceState(stateRef.current, totalBalanceInt));
    },
    [commit]
  );

  const sendChatMessage = useCallback(
    (text: string, attachmentUri?: string) => {
      const clean = text.trim();
      if (!clean && !attachmentUri) return;
      commit(appendUserMessage(stateRef.current, clean, attachmentUri));
      setIsAiTyping(true);
      const snapshot = stateRef.current;
      const priorMessages = snapshot.messages.slice(0, -1);
      void (async () => {
        const reply = await generateGuardianReply(
          clean || 'User mengirim lampiran foto struk/dokumen.',
          snapshot.pockets,
          snapshot.settings.aiTone,
          priorMessages,
          snapshot.transactions
        );
        commit(appendParsedReply(stateRef.current, reply));
        setIsAiTyping(false);
      })();
    },
    [commit]
  );

  const updateDraftPocket = useCallback(
    (messageId: string, draftId: string, pocketId: string) => {
      commit(updateDraftPocketInState(stateRef.current, messageId, draftId, pocketId));
    },
    [commit]
  );

  const clearChat = useCallback(() => {
    setIsAiTyping(false);
    commit(startNewChatSession(stateRef.current));
  }, [commit]);

  const selectChatSession = useCallback(
    (sessionId: string) => {
      setIsAiTyping(false);
      commit(switchChatSession(stateRef.current, sessionId));
    },
    [commit]
  );

  const removeChatSession = useCallback(
    (sessionId: string) => {
      commit(deleteChatSession(stateRef.current, sessionId));
    },
    [commit]
  );

  const confirmMessageDrafts = useCallback(
    (messageId: string) => {
      commit(confirmDraftsInState(stateRef.current, messageId));
    },
    [commit]
  );

  const discardMessageDrafts = useCallback(
    (messageId: string) => {
      commit(discardDraftsInState(stateRef.current, messageId));
    },
    [commit]
  );

  const deleteTransaction = useCallback(
    (txId: string) => {
      commit(removeTransaction(stateRef.current, txId));
    },
    [commit]
  );

  const setAiTone = useCallback(
    (aiTone: AiTone) => {
      const prev = stateRef.current;
      commit({
        ...prev,
        settings: { ...prev.settings, aiTone },
      });
    },
    [commit]
  );

  const setWarnPct = useCallback(
    (warnPct: number) => {
      const prev = stateRef.current;
      commit({
        ...prev,
        settings: { ...prev.settings, warnPct },
      });
    },
    [commit]
  );

  const toggleHideBalance = useCallback(() => {
    const prev = stateRef.current;
    commit({
      ...prev,
      settings: { ...prev.settings, hideBalance: !prev.settings.hideBalance },
    });
  }, [commit]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemePreference(mode);
    const prev = stateRef.current;
    commit({
      ...prev,
      settings: { ...prev.settings, themeMode: mode },
    });
  }, [commit]);

  const value = useMemo<JagaSakuContextValue>(
    () => ({
      ...state,
      summary,
      isAiTyping,
      addTransaction,
      addPocket,
      deletePocket,
      transferBetweenPockets,
      reconcileBalance,
      resetWithInitialBalance,
      sendChatMessage,
      updateDraftPocket,
      clearChat,
      selectChatSession,
      removeChatSession,
      confirmMessageDrafts,
      discardMessageDrafts,
      deleteTransaction,
      setAiTone,
      setThemeMode,
      setWarnPct,
      toggleHideBalance,
    }),
    [
      addPocket,
      addTransaction,
      confirmMessageDrafts,
      clearChat,
      deletePocket,
      deleteTransaction,
      discardMessageDrafts,
      isAiTyping,
      reconcileBalance,
      removeChatSession,
      resetWithInitialBalance,
      selectChatSession,
      sendChatMessage,
      state,
      summary,
      setAiTone,
      setThemeMode,
      setWarnPct,
      toggleHideBalance,
      transferBetweenPockets,
      updateDraftPocket,
    ]
  );

  return <JagaSakuContext.Provider value={value}>{children}</JagaSakuContext.Provider>;
}

export function useJagaSaku(): JagaSakuContextValue {
  const ctx = useContext(JagaSakuContext);
  if (!ctx) throw new Error('useJagaSaku must be used inside JagaSakuProvider');
  return ctx;
}
