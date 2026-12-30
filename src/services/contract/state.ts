import type {
  Account,
  AppSettings,
  AuditLog,
  ChatMessage,
  ChatSession,
  Pocket,
  Transaction,
} from './types';

export type JagaSakuState = {
  accounts: Account[];
  pockets: Pocket[];
  transactions: Transaction[];
  messages: ChatMessage[];
  chatSessions: ChatSession[];
  activeSessionId: string;
  auditLogs: AuditLog[];
  settings: AppSettings;
  lastUpdatedLabel: string;
};

export type TransactionResult = {
  state: JagaSakuState;
  ok: boolean;
  error?: string;
  deficitPocketId?: string;
};

export type ParsedAssistantReply = {
  text: string;
  drafts?: import('./types').DraftItem[];
  impactNote?: string;
};
