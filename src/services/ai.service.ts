import { formatRupiah, todayDateKey } from '@/utils/format';
import { nextId } from '@/utils/id';

import type { ParsedAssistantReply } from './interfaces/state';
import type { AiTone, ChatMessage, DraftItem, Pocket, Transaction } from './interfaces/types';
import { parseLocalMessage } from './parser.service';

function getToneGuide(aiTone: AiTone): string {
  if (aiTone === 'adaptive') return process.env.EXPO_PUBLIC_AI_TONE_ADAPTIVE || 'adaptive';
  if (aiTone === 'concise') return process.env.EXPO_PUBLIC_AI_TONE_CONCISE || 'concise';
  return process.env.EXPO_PUBLIC_AI_TONE_STRICT || 'strict';
}

type RawAiJson = {
  reply?: string;
  message?: string;
  response?: string;
  text?: string;
  drafts?: { title?: string; amountInt?: number; type?: string; pocketId?: string }[];
};

function buildSystemInstruction(
  pockets: Pocket[],
  transactions: Transaction[],
  aiTone: AiTone
): string {
  const totalBalance = pockets.reduce((acc, p) => acc + p.balanceInt, 0);
  const pocketContext = pockets
    .map((p) => {
      const daily =
        p.type === 'spending' && p.durationDays && p.durationDays > 0 && p.balanceInt > 0
          ? `, batas harian ~${formatRupiah(Math.floor(p.balanceInt / p.durationDays))}`
          : '';
      return `- ${p.name} (id: ${p.id}, tipe: ${p.type}, sisa: ${formatRupiah(p.balanceInt)}${daily})`;
    })
    .join('\n');

  const recentTx = transactions
    .slice(0, 8)
    .map((t) => {
      const pName = pockets.find((p) => p.id === t.pocketId)?.name ?? 'Utama';
      const sign = t.type === 'income' ? '+' : t.type === 'expense' ? '-' : '';
      return `- ${t.dateKey}: ${t.title} ${sign}${formatRupiah(t.amountInt)} (${pName})`;
    })
    .join('\n');

  const basePrompt = process.env.EXPO_PUBLIC_AI_SYSTEM_PROMPT || '';
  const jsonRules = process.env.EXPO_PUBLIC_AI_JSON_RULES || '';

  return [
    basePrompt,
    `Gaya bahasa: ${getToneGuide(aiTone)}`,
    `Hari ini: ${todayDateKey()}`,
    `Total saldo user: ${formatRupiah(totalBalance)}`,
    'Daftar kantong saat ini:',
    pocketContext,
    recentTx ? `Transaksi terakhir:\n${recentTx}` : '',
    'Jika user berdiskusi atau bertanya rencana belanja tanpa menyebut nominal pasti, jawab langsung secara kontekstual (gunakan estimasi wajar di Indonesia jika perlu, kaitkan dengan sisa kantong & batas harian) dan kosongkan drafts: [].',
    jsonRules,
  ]
    .filter(Boolean)
    .join('\n');
}

const QUESTION_GUARD_RE = /\?|boleh|bisa\s+gak|aman\s+gak|mampu|cukup|evaluasi|worth|layak|gimana|bagaimana|menurutmu|saran/i;
const TX_VERB_RE = /\b(beli|bayar|keluar|jajan|habis|transfer|kirim|gaji|masuk|dapat|terima|top\s*up|isi|nabung)\b/i;

function attachFallbackDrafts(
  baseReply: ParsedAssistantReply,
  userText: string,
  pockets: Pocket[]
): ParsedAssistantReply {
  if (baseReply.drafts && baseReply.drafts.length > 0) return baseReply;
  if (QUESTION_GUARD_RE.test(userText) || !TX_VERB_RE.test(userText)) return baseReply;

  const fallback = parseLocalMessage(userText, pockets);
  if (!fallback.drafts || fallback.drafts.length === 0) return baseReply;

  return {
    ...baseReply,
    drafts: fallback.drafts,
    impactNote: fallback.impactNote,
  };
}

function normalizeAiReply(rawText: string, pockets: Pocket[], userText: string): ParsedAssistantReply | null {
  const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  if (!cleaned) return null;

  try {
    const parsed = JSON.parse(cleaned) as RawAiJson;
    const replyText = (parsed.reply ?? parsed.message ?? parsed.response ?? parsed.text ?? '').trim();
    const validPocketIds = new Set(pockets.map((p) => p.id));
    const fallbackSpendId = pockets.find((p) => p.type === 'spending')?.id ?? pockets[0]?.id ?? 'pk-unallocated';
    const unallocId = pockets.find((p) => p.type === 'unallocated')?.id ?? fallbackSpendId;

    const drafts: DraftItem[] = (parsed.drafts ?? [])
      .filter((d) => typeof d.amountInt === 'number' && d.amountInt > 0)
      .map((d) => {
        const type: 'income' | 'expense' = d.type === 'income' ? 'income' : 'expense';
        const chosenPocket =
          type === 'income'
            ? unallocId
            : d.pocketId && validPocketIds.has(d.pocketId)
              ? d.pocketId
              : fallbackSpendId;
        return {
          id: nextId('draft'),
          type,
          amountInt: Math.round(d.amountInt!),
          pocketId: chosenPocket,
          title: (d.title ?? 'Transaksi').trim(),
          dateKey: todayDateKey(),
          source: 'ai' as const,
        };
      });

    if (!replyText && drafts.length === 0) return null;

    const impactNote =
      drafts.length > 0
        ? `Dampak setelah disimpan: ${drafts
            .map((d) => {
              const p = pockets.find((x) => x.id === d.pocketId);
              if (!p) return '';
              const after = d.type === 'income' ? p.balanceInt + d.amountInt : p.balanceInt - d.amountInt;
              return `${p.name} tersisa ${formatRupiah(after)}`;
            })
            .filter(Boolean)
            .join(', ')}.`
        : undefined;

    return attachFallbackDrafts(
      {
        text: replyText || `Saya siapkan ${drafts.length} draf transaksi. Periksa sebelum disimpan:`,
        drafts: drafts.length > 0 ? drafts : undefined,
        impactNote,
      },
      userText,
      pockets
    );
  } catch {
    // Model returned natural conversational prose instead of JSON — show it directly
    // and still extract deterministic drafts if the user reported a transaction.
    return attachFallbackDrafts({ text: cleaned }, userText, pockets);
  }
}

function toHistoryPairs(history: ChatMessage[]): { role: 'user' | 'assistant'; text: string }[] {
  return history
    .slice(-8)
    .filter((m) => m.text.trim().length > 0)
    .map((m) => ({ role: m.role, text: m.text.trim() }));
}

async function callGemini(
  userText: string,
  history: { role: 'user' | 'assistant'; text: string }[],
  systemInstruction: string,
  pockets: Pocket[]
): Promise<ParsedAssistantReply | null> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.EXPO_PUBLIC_AI_MODEL || 'gemini-3.5-flash-lite';
  const contents = [
    ...history.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    { role: 'user', parts: [{ text: userText }] },
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return raw ? normalizeAiReply(raw, pockets, userText) : null;
  } catch {
    return null;
  }
}

async function callOpenAiCompatible(
  url: string,
  apiKey: string | undefined,
  model: string,
  userText: string,
  history: { role: 'user' | 'assistant'; text: string }[],
  systemInstruction: string,
  pockets: Pocket[]
): Promise<ParsedAssistantReply | null> {
  if (!apiKey) return null;

  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.map((m) => ({ role: m.role, content: m.text })),
    { role: 'user', content: userText },
  ];

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: 'json_object' },
        temperature: 0.6,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content;
    return raw ? normalizeAiReply(raw, pockets, userText) : null;
  } catch {
    return null;
  }
}

/**
 * Fallback chain: Gemini -> Groq -> OpenRouter -> local offline parser.
 * Sends recent conversation + transaction context so replies feel natural and aware.
 */
export async function generateGuardianReply(
  userText: string,
  pockets: Pocket[],
  aiTone: AiTone,
  history: ChatMessage[] = [],
  transactions: Transaction[] = []
): Promise<ParsedAssistantReply> {
  const systemInstruction = buildSystemInstruction(pockets, transactions, aiTone);
  const recentHistory = toHistoryPairs(history);

  const geminiReply = await callGemini(userText, recentHistory, systemInstruction, pockets);
  if (geminiReply) return geminiReply;

  const groqReply = await callOpenAiCompatible(
    'https://api.groq.com/openai/v1/chat/completions',
    process.env.EXPO_PUBLIC_GROQ_API_KEY,
    process.env.EXPO_PUBLIC_GROQ_MODEL || 'openai/gpt-oss-20b',
    userText,
    recentHistory,
    systemInstruction,
    pockets
  );
  if (groqReply) return groqReply;

  const openRouterReply = await callOpenAiCompatible(
    'https://openrouter.ai/api/v1/chat/completions',
    process.env.EXPO_PUBLIC_OPENROUTER_API_KEY,
    process.env.EXPO_PUBLIC_OPENROUTER_MODEL || 'openrouter/free',
    userText,
    recentHistory,
    systemInstruction,
    pockets
  );
  if (openRouterReply) return openRouterReply;

  return parseLocalMessage(userText, pockets, aiTone);
}
