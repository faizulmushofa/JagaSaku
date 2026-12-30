import { formatRupiah, todayDateKey } from '@/utils/format';
import { nextId } from '@/utils/id';

import type { ParsedAssistantReply } from './interfaces/state';
import type { AiTone, DraftItem, Pocket } from './interfaces/types';

const AMOUNT_RE = /(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?\b/i;

function parseUnitAmount(numStr: string, unit?: string): number {
  const normalized = numStr.replace(/\./g, '').replace(',', '.');
  const value = Number.parseFloat(normalized);
  if (!Number.isFinite(value) || value <= 0) return 0;
  const u = (unit ?? '').toLowerCase();
  if (u === 'jt' || u === 'juta') return Math.round(value * 1_000_000);
  if (u === 'rb' || u === 'ribu' || u === 'k') return Math.round(value * 1_000);
  return Math.round(value);
}

function guessPocketId(text: string, pockets: Pocket[]): string {
  const lower = text.toLowerCase();
  const findBy = (keywords: string[]) =>
    pockets.find((p) => keywords.some((k) => p.name.toLowerCase().includes(k)));

  if (/nasi|makan|kopi|minum|jajan|warung|bakso|mie|roti|snack|minimar|alfamart|indomaret/.test(lower)) {
    return findBy(['makan'])?.id ?? pockets.find((p) => p.type === 'spending')?.id ?? 'unallocated';
  }
  if (/bensin|ojek|gojek|grab|angkot|parkir|tol|kereta|bus|transport|motor/.test(lower)) {
    return findBy(['transport'])?.id ?? pockets.find((p) => p.type === 'spending')?.id ?? 'unallocated';
  }
  if (/tabung|nabung|simpan/.test(lower)) {
    return findBy(['tabung'])?.id ?? pockets.find((p) => p.type === 'protected')?.id ?? 'unallocated';
  }
  if (/kos|listrik|air|wifi|internet|tagihan|cicil|bayar/.test(lower)) {
    return findBy(['kos', 'tagihan'])?.id ?? pockets.find((p) => p.type === 'protected')?.id ?? 'unallocated';
  }
  return pockets.find((p) => p.type === 'spending')?.id ?? 'unallocated';
}

function cleanItemTitle(segment: string): string {
  return segment
    .replace(/\b(tadi|barusan|beli|bayar|buat|untuk|terima|dapat|masukin)\b/gi, '')
    .replace(AMOUNT_RE, '')
    .replace(/\bRp\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase()) || 'Transaksi';
}

/**
 * Deterministic local parser for P0 offline usage.
 * In P1, swap or augment with a Supabase Edge Function calling an LLM.
 */
export function parseLocalMessage(
  input: string,
  pockets: Pocket[],
  aiTone: AiTone = 'strict'
): ParsedAssistantReply {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  // Quick status queries (skip when user is asking a purchase discussion like "ngopi aman gak?")
  const isDiscussion = /boleh|evaluasi|mampu|cukup|bisa\s+gak|aman\s+gak|worth|layak/.test(lower);
  if (/sisa|saldo|aman|cek/.test(lower) && !AMOUNT_RE.test(trimmed) && !isDiscussion) {
    const matched = pockets.find((p) => lower.includes(p.name.toLowerCase()));
    if (matched) {
      const daily =
        matched.durationDays && matched.durationDays > 0 && matched.balanceInt > 0
          ? ` Batas aman ${formatRupiah(Math.floor(matched.balanceInt / matched.durationDays))}/hari.`
          : '';
      if (aiTone === 'concise') {
        return { text: `${matched.name}: ${formatRupiah(matched.balanceInt)} · ${matched.balanceInt < 0 ? 'Defisit' : 'Aman'}.` };
      }
      if (aiTone === 'adaptive') {
        return {
          text:
            matched.balanceInt < 0
              ? `Kantong ${matched.name} sedang minus ${formatRupiah(matched.balanceInt)}. Yuk segera ditutup dari kantong lain.`
              : `Kantong ${matched.name} masih tersisa ${formatRupiah(matched.balanceInt)}.${daily} Tetap jaga ritmenya ya.`,
        };
      }
      return {
        text: `Kantong ${matched.name} tersisa ${formatRupiah(matched.balanceInt)}.${daily}`,
      };
    }
    const spendable = pockets
      .filter((p) => p.type === 'spending')
      .reduce((acc, p) => acc + p.balanceInt, 0);
    const unalloc = pockets.find((p) => p.type === 'unallocated')?.balanceInt ?? 0;
    if (aiTone === 'concise') {
      return { text: `Siap pakai: ${formatRupiah(spendable)} · Belum dibagi: ${formatRupiah(unalloc)}.` };
    }
    if (aiTone === 'adaptive') {
      return {
        text: `Uang siap pakaimu sekarang ${formatRupiah(spendable)}, dan masih ada ${formatRupiah(unalloc)} yang belum dibagi.`,
      };
    }
    return {
      text: `Uang siap pakai saat ini ${formatRupiah(spendable)}. Belum dialokasikan: ${formatRupiah(unalloc)}.`,
    };
  }

  // Allocation advice query
  if (/bagi|alokasi/.test(lower)) {
    const unalloc = pockets.find((p) => p.type === 'unallocated')?.balanceInt ?? 0;
    if (unalloc <= 0) {
      return { text: 'Semua saldo sudah dibagi ke kantong.' };
    }
    const save = Math.round(unalloc * 0.4);
    const food = Math.round(unalloc * 0.4);
    const trans = unalloc - save - food;
    if (aiTone === 'concise') {
      return { text: `Belum dibagi ${formatRupiah(unalloc)}: Tabungan ${formatRupiah(save)}, Makan ${formatRupiah(food)}, Transport ${formatRupiah(trans)}.` };
    }
    return {
      text: `Ada ${formatRupiah(unalloc)} belum dialokasikan. Saran pembagian aman: Tabungan ${formatRupiah(save)}, Makan ${formatRupiah(food)}, Transport ${formatRupiah(trans)}.`,
    };
  }

  // Purchase evaluation query ("boleh beli kopi 35rb?", "beli rokok bisa gak?", "ngopi aman?")
  if (isDiscussion) {
    let amount = 0;
    const match = trimmed.match(AMOUNT_RE);
    if (match) {
      amount = parseUnitAmount(match[1], match[2]);
    } else if (/kopi|ngopi|cafe|kafe/.test(lower)) {
      amount = 25_000;
    } else if (/rokok|vape|liquid/.test(lower)) {
      amount = 30_000;
    } else if (/makan|nongkrong|jajan|snack/.test(lower)) {
      amount = 35_000;
    }

    const pocketId = guessPocketId(trimmed, pockets);
    const pocket = pockets.find((p) => p.id === pocketId);
    if (pocket && amount > 0) {
      const estTag = match ? '' : ` (estimasi ~${formatRupiah(amount)})`;
      const after = pocket.balanceInt - amount;
      const daily =
        pocket.durationDays && pocket.durationDays > 0 && pocket.balanceInt > 0
          ? Math.floor(pocket.balanceInt / pocket.durationDays)
          : null;

      if (aiTone === 'concise') {
        return {
          text: `${pocket.name}${estTag}: ${formatRupiah(after)} · ${after < 0 ? 'Tunda' : 'Aman'}.`,
        };
      }
      if (after < 0) {
        return {
          text:
            aiTone === 'adaptive'
              ? `Sebaiknya tunda dulu${estTag}. ${pocket.name} cuma sisa ${formatRupiah(pocket.balanceInt)}, jadi kurang ${formatRupiah(Math.abs(after))}.`
              : `Tidak disarankan${estTag}. ${pocket.name} hanya tersisa ${formatRupiah(pocket.balanceInt)}, akan defisit ${formatRupiah(after)}. Tunda dulu.`,
        };
      }
      const dailyNote =
        daily && amount > daily
          ? ` Nominal ini di atas batas harianmu (${formatRupiah(daily)}/hari), jadi kurangi jajan lain hari ini.`
          : daily
            ? ` Masih di bawah batas harianmu (${formatRupiah(daily)}/hari).`
            : '';
      return {
        text:
          aiTone === 'adaptive'
            ? `Boleh${estTag}. Setelah itu ${pocket.name} tersisa ${formatRupiah(after)}.${dailyNote}`
            : `Aman${estTag}. Sisa ${pocket.name} menjadi ${formatRupiah(after)}.${dailyNote}`,
      };
    }
  }

  // Transaction extraction (supports multiple items split by "dan", ",", "+")
  const segments = trimmed.split(/\s+dan\s+|,|\+/i).map((s) => s.trim()).filter(Boolean);
  const isIncome = /\b(gaji|masuk|dapat|terima|freelance|bonus|pemasukan)\b/i.test(lower);
  const dateKey = todayDateKey();
  const drafts: DraftItem[] = [];

  for (const seg of segments) {
    const match = seg.match(AMOUNT_RE);
    if (!match) continue;
    const amountInt = parseUnitAmount(match[1], match[2]);
    if (amountInt <= 0) continue;

    const unallocId = pockets.find((p) => p.type === 'unallocated')?.id ?? 'unallocated';
    drafts.push({
      id: nextId('draft'),
      type: isIncome ? 'income' : 'expense',
      amountInt,
      pocketId: isIncome ? unallocId : guessPocketId(seg, pockets),
      title: cleanItemTitle(seg),
      dateKey,
      source: 'ai',
    });
  }

  if (drafts.length > 0) {
    const impactParts = drafts.map((d) => {
      const p = pockets.find((x) => x.id === d.pocketId);
      if (!p) return '';
      const after = d.type === 'income' ? p.balanceInt + d.amountInt : p.balanceInt - d.amountInt;
      return `${p.name} tersisa ${formatRupiah(after)}`;
    }).filter(Boolean);

    return {
      text: `Saya siapkan ${drafts.length} draf ${isIncome ? 'pemasukan' : 'pengeluaran'}. Periksa kantong sebelum disimpan:`,
      drafts,
      impactNote: `Dampak setelah disimpan: ${impactParts.join(', ')}.`,
    };
  }

  return {
    text: 'Coba tulis transaksi seperti "beli nasi 25rb dan bensin 15rb", atau tanyakan "sisa makan?" dan "evaluasi beli kopi 35rb".',
  };
}
