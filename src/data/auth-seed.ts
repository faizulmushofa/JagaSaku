import type { StoredMockAccount } from '@/services/interfaces/auth';

// shortcut: mock auth accounts until Supabase Auth is connected.
export const INITIAL_MOCK_ACCOUNTS: StoredMockAccount[] = [
  {
    id: 'usr-demo',
    name: 'Faizul',
    email: 'demo@jagasaku.app',
    password: 'password123',
    createdAt: '2026-12-30T00:00:00.000Z',
  },
];
