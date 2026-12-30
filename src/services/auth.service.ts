import { nextId } from '@/utils/id';

import type {
  AuthResult,
  AuthUser,
  LoginInput,
  RegisterInput,
  ResetPasswordResult,
  StoredMockAccount,
} from './interfaces/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toPublicUser(acc: StoredMockAccount): AuthUser {
  return {
    id: acc.id,
    name: acc.name,
    email: acc.email,
    createdAt: acc.createdAt,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function loginWithMock(
  accounts: StoredMockAccount[],
  input: LoginInput
): AuthResult {
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (!email) return { ok: false, error: 'Email wajib diisi.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Format email tidak valid.' };
  if (!password) return { ok: false, error: 'Password wajib diisi.' };

  const found = accounts.find((a) => normalizeEmail(a.email) === email);
  if (!found || found.password !== password) {
    return { ok: false, error: 'Email atau password salah.' };
  }

  return { ok: true, user: toPublicUser(found) };
}

export function registerWithMock(
  accounts: StoredMockAccount[],
  input: RegisterInput
): { result: AuthResult; accounts: StoredMockAccount[] } {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (name.length < 2) {
    return { accounts, result: { ok: false, error: 'Nama minimal 2 karakter.' } };
  }
  if (!EMAIL_RE.test(email)) {
    return { accounts, result: { ok: false, error: 'Format email tidak valid.' } };
  }
  if (password.length < 6) {
    return { accounts, result: { ok: false, error: 'Password minimal 6 karakter.' } };
  }
  if (password !== input.confirmPassword) {
    return { accounts, result: { ok: false, error: 'Konfirmasi password tidak sama.' } };
  }
  if (accounts.some((a) => normalizeEmail(a.email) === email)) {
    return { accounts, result: { ok: false, error: 'Email sudah terdaftar.' } };
  }

  const created: StoredMockAccount = {
    id: nextId('usr'),
    name,
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  return {
    accounts: [...accounts, created],
    result: { ok: true, user: toPublicUser(created) },
  };
}

export function requestPasswordResetMock(
  accounts: StoredMockAccount[],
  emailInput: string
): ResetPasswordResult {
  const email = normalizeEmail(emailInput);
  if (!email) return { ok: false, error: 'Email wajib diisi.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Format email tidak valid.' };

  const exists = accounts.some((a) => normalizeEmail(a.email) === email);
  if (!exists) {
    return {
      ok: true,
      message: 'Jika email terdaftar, tautan reset dikirim (mode mock lokal).',
    };
  }
  return {
    ok: true,
    message: `Tautan reset disimulasikan ke ${email} (mode mock lokal).`,
  };
}

export function loginWithGoogleMock(): AuthResult {
  return {
    ok: true,
    user: {
      id: 'usr-google-demo',
      name: 'Faizul',
      email: 'faizul.google@jagasaku.app',
      createdAt: new Date().toISOString(),
    },
  };
}

export function updateProfileMock(
  accounts: StoredMockAccount[],
  currentUser: AuthUser,
  input: { name: string; email: string; avatarUri?: string | null; newPassword?: string }
): { result: AuthResult; accounts: StoredMockAccount[] } {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);

  if (name.length < 2) {
    return { accounts, result: { ok: false, error: 'Nama minimal 2 karakter.' } };
  }
  if (!EMAIL_RE.test(email)) {
    return { accounts, result: { ok: false, error: 'Format email tidak valid.' } };
  }
  const taken = accounts.some(
    (a) => a.id !== currentUser.id && normalizeEmail(a.email) === email
  );
  if (taken) {
    return { accounts, result: { ok: false, error: 'Email sudah dipakai akun lain.' } };
  }
  if (input.newPassword && input.newPassword.length < 6) {
    return { accounts, result: { ok: false, error: 'Password baru minimal 6 karakter.' } };
  }

  const nextAvatar =
    input.avatarUri === null
      ? undefined
      : input.avatarUri !== undefined
        ? input.avatarUri
        : currentUser.avatarUri;

  const updated: AuthUser = { ...currentUser, name, email, avatarUri: nextAvatar };
  const nextAccounts = accounts.map((a) =>
    a.id === currentUser.id
      ? {
          ...a,
          name,
          email,
          avatarUri: nextAvatar,
          password: input.newPassword ? input.newPassword : a.password,
        }
      : a
  );
  return { accounts: nextAccounts, result: { ok: true, user: updated } };
}
