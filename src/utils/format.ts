/**
 * Formats integer Indonesian Rupiah using dot thousands separators.
 * Example: 1700000 -> "Rp1.700.000", -30000 -> "-Rp30.000".
 */
export function formatRupiah(amountInt: number): string {
  const safe = Math.trunc(Number.isFinite(amountInt) ? amountInt : 0);
  const abs = Math.abs(safe);
  const digits = String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return safe < 0 ? `-Rp${digits}` : `Rp${digits}`;
}

export function formatSignedRupiah(amountInt: number, kind: 'income' | 'expense' | 'neutral'): string {
  const abs = Math.abs(Math.trunc(amountInt));
  const body = formatRupiah(abs);
  if (kind === 'income') return `+${body}`;
  if (kind === 'expense') return `-${body}`;
  return body;
}

export function formatCompactRupiah(amountInt: number): string {
  const abs = Math.abs(Math.trunc(amountInt));
  const sign = amountInt < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1).replace('.', ',');
    return `${sign}Rp${val}jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${Math.round(abs / 1_000)}rb`;
  }
  return `${sign}Rp${abs}`;
}

/** Formats raw digit string inside keypad inputs ("5000000" -> "5.000.000"). */
export function formatDigits(raw: string): string {
  const clean = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (!clean) return '0';
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function parseDigitsToInt(raw: string): number {
  const clean = raw.replace(/\D/g, '');
  if (!clean) return 0;
  const num = Number.parseInt(clean, 10);
  return Number.isSafeInteger(num) ? num : 0;
}

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateGroupLabel(dateKey: string): string {
  const today = todayDateKey();
  const [y, m, d] = dateKey.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const short = `${d} ${months[(m ?? 1) - 1] ?? ''} ${y}`;
  if (dateKey === today) return `Hari ini · ${short}`;

  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yKey = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
  if (dateKey === yKey) return `Kemarin · ${short}`;
  return short;
}
