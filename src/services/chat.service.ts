import { formatRupiah } from '@/utils/format';
import { nextId } from '@/utils/id';

import type { JagaSakuState, ParsedAssistantReply } from './interfaces/state';
import type { ChatMessage, ChatSession } from './interfaces/types';
import { applyTransaction } from './transaction.service';

function syncActiveSession(state: JagaSakuState, messages: ChatMessage[]): JagaSakuState {
  if (messages.length === 0) {
    return { ...state, messages };
  }
  const firstUser = messages.find((m) => m.role === 'user')?.text ?? 'Chat baru';
  const title = firstUser.length > 34 ? `${firstUser.slice(0, 34)}…` : firstUser;
  const now = new Date().toISOString();

  const exists = state.chatSessions.some((s) => s.id === state.activeSessionId);
  const chatSessions: ChatSession[] = exists
    ? state.chatSessions.map((s) =>
        s.id === state.activeSessionId ? { ...s, title, messages, updatedAt: now } : s
      )
    : [{ id: state.activeSessionId, title, messages, updatedAt: now }, ...state.chatSessions];

  return { ...state, messages, chatSessions };
}

export function appendUserMessage(
  state: JagaSakuState,
  text: string,
  attachmentUri?: string
): JagaSakuState {
  const clean = text.trim();
  if (!clean && !attachmentUri) return state;

  const userMsg: ChatMessage = {
    id: nextId('msg'),
    role: 'user',
    text: clean || 'Lampiran foto',
    attachmentUri,
    createdAt: new Date().toISOString(),
  };

  return syncActiveSession(state, [...state.messages, userMsg]);
}

export function appendParsedReply(
  state: JagaSakuState,
  parsed: ParsedAssistantReply
): JagaSakuState {
  const botMsg: ChatMessage = {
    id: nextId('msg'),
    role: 'assistant',
    text: parsed.text,
    drafts: parsed.drafts,
    impactNote: parsed.impactNote,
    saved: false,
    createdAt: new Date().toISOString(),
  };

  return syncActiveSession(state, [...state.messages, botMsg]);
}

export function updateDraftPocketInState(
  state: JagaSakuState,
  messageId: string,
  draftId: string,
  pocketId: string
): JagaSakuState {
  const nextMessages = state.messages.map((m) => {
    if (m.id !== messageId || !m.drafts || m.saved) return m;
    const drafts = m.drafts.map((d) => (d.id === draftId ? { ...d, pocketId } : d));
    const impactParts = drafts
      .map((d) => {
        const p = state.pockets.find((x) => x.id === d.pocketId);
        if (!p) return '';
        const after = d.type === 'income' ? p.balanceInt + d.amountInt : p.balanceInt - d.amountInt;
        return `${p.name} tersisa ${formatRupiah(after)}`;
      })
      .filter(Boolean);
    return {
      ...m,
      drafts,
      impactNote: `Dampak setelah disimpan: ${impactParts.join(', ')}.`,
    };
  });
  return syncActiveSession(state, nextMessages);
}

export function startNewChatSession(state: JagaSakuState): JagaSakuState {
  const newId = nextId('chat');
  return {
    ...state,
    activeSessionId: newId,
    messages: [],
  };
}

export function switchChatSession(state: JagaSakuState, sessionId: string): JagaSakuState {
  const target = state.chatSessions.find((s) => s.id === sessionId);
  if (!target) return state;
  return {
    ...state,
    activeSessionId: target.id,
    messages: target.messages,
  };
}

export function deleteChatSession(state: JagaSakuState, sessionId: string): JagaSakuState {
  const remaining = state.chatSessions.filter((s) => s.id !== sessionId);
  if (state.activeSessionId === sessionId) {
    const nextActive = remaining[0];
    return {
      ...state,
      chatSessions: remaining,
      activeSessionId: nextActive?.id ?? nextId('chat'),
      messages: nextActive?.messages ?? [],
    };
  }
  return { ...state, chatSessions: remaining };
}

export function confirmDraftsInState(state: JagaSakuState, messageId: string): JagaSakuState {
  const target = state.messages.find((m) => m.id === messageId);
  if (!target?.drafts || target.saved) return state;

  let next = state;
  for (const d of target.drafts) {
    const res = applyTransaction(next, {
      type: d.type,
      amountInt: d.amountInt,
      pocketId: d.pocketId,
      title: d.title,
      source: d.source,
      dateKey: d.dateKey,
    });
    if (res.ok) next = res.state;
  }

  const nextMessages = next.messages.map((m) => (m.id === messageId ? { ...m, saved: true } : m));
  return syncActiveSession(next, nextMessages);
}

export function discardDraftsInState(state: JagaSakuState, messageId: string): JagaSakuState {
  const nextMessages = state.messages.map((m) =>
    m.id === messageId
      ? { ...m, drafts: undefined, text: 'Draf dibatalkan. Tidak ada saldo yang berubah.' }
      : m
  );
  return syncActiveSession(state, nextMessages);
}
