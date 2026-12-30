export type PocketType = 'unallocated' | 'spending' | 'protected';

export type TransactionType =
  | 'income'
  | 'expense'
  | 'pocket_transfer'
  | 'account_transfer'
  | 'adjustment';

export type TransactionSource = 'manual' | 'ai' | 'ocr' | 'reconcile';

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export type Account = {
  id: string;
  name: string;
  balanceInt: number;
  isDefault: boolean;
  updatedAt: string;
};

export type Pocket = {
  id: string;
  name: string;
  type: PocketType;
  balanceInt: number;
  /** Optional starting allocation used for progress bar denominator. */
  allocatedInt?: number;
  /** Optional savings goal target for protected pockets. */
  targetInt?: number;
  /** Optional deadline ISO date (YYYY-MM-DD). */
  deadlineDate?: string;
  /** Optional number of days to compute daily safe spend. */
  durationDays?: number;
  warnPct: number;
  criticalPct: number;
  icon: 'restaurant' | 'local_gas_station' | 'savings' | 'home' | 'wallet';
};

export type Transaction = {
  id: string;
  type: TransactionType;
  amountInt: number;
  accountId: string;
  pocketId: string;
  toAccountId?: string;
  toPocketId?: string;
  title: string;
  note?: string;
  source: TransactionSource;
  /** YYYY-MM-DD local date used for grouping. */
  dateKey: string;
  occurredAt: string;
};

export type DraftItem = {
  id: string;
  type: 'income' | 'expense';
  amountInt: number;
  pocketId: string;
  title: string;
  dateKey: string;
  source: 'ai' | 'ocr';
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentUri?: string;
  drafts?: DraftItem[];
  saved?: boolean;
  impactNote?: string;
  createdAt: string;
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
};

export type AuditLog = {
  id: string;
  entityType: 'transaction' | 'pocket' | 'account';
  entityId: string;
  action: 'create' | 'update' | 'delete';
  summary: string;
  createdAt: string;
};

export type AiTone = 'strict' | 'adaptive' | 'concise';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppSettings = {
  warnPct: number;
  criticalPct: number;
  quietHours: string;
  aiTone: AiTone;
  themeMode: ThemeMode;
  hideBalance: boolean;
};

export type BalancesSummary = {
  totalBalance: number;
  spendableBalance: number;
  unallocatedBalance: number;
  protectedBalance: number;
  deficitPocket: Pocket | null;
};

/**
 * Repository contract kept backend-agnostic so Supabase can replace the
 * in-memory adapter in src/services/ without touching screen components.
 */
export type NewTransactionInput = {
  type: TransactionType;
  amountInt: number;
  pocketId: string;
  toPocketId?: string;
  title: string;
  note?: string;
  source: TransactionSource;
  dateKey?: string;
};

export type NewPocketInput = {
  name: string;
  type: 'spending' | 'protected';
  initialAllocationInt?: number;
  targetInt?: number;
  icon?: Pocket['icon'];
};
