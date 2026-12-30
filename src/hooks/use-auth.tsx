import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

import { INITIAL_MOCK_ACCOUNTS } from '@/data/auth-seed';
import {
  loginWithGoogleMock,
  loginWithMock,
  registerWithMock,
  requestPasswordResetMock,
  updateProfileMock,
} from '@/services/auth.service';
import type {
  AuthResult,
  AuthUser,
  LoginInput,
  RegisterInput,
  ResetPasswordResult,
  StoredMockAccount,
} from '@/services/interfaces/auth';

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => AuthResult;
  loginWithGoogle: () => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  requestPasswordReset: (email: string) => ResetPasswordResult;
  updateProfile: (input: { name: string; email: string; avatarUri?: string | null; newPassword?: string }) => AuthResult;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<StoredMockAccount[]>(INITIAL_MOCK_ACCOUNTS);
  const [user, setUser] = useState<AuthUser | null>(null);

  const accountsRef = useRef(accounts);
  accountsRef.current = accounts;

  const login = useCallback((input: LoginInput): AuthResult => {
    const res = loginWithMock(accountsRef.current, input);
    if (res.ok) setUser(res.user);
    return res;
  }, []);

  const loginWithGoogle = useCallback((): AuthResult => {
    const res = loginWithGoogleMock();
    if (res.ok) setUser(res.user);
    return res;
  }, []);

  const register = useCallback((input: RegisterInput): AuthResult => {
    const { result, accounts: nextAccounts } = registerWithMock(accountsRef.current, input);
    if (result.ok) {
      accountsRef.current = nextAccounts;
      setAccounts(nextAccounts);
      setUser(result.user);
    }
    return result;
  }, []);

  const requestPasswordReset = useCallback(
    (email: string): ResetPasswordResult => requestPasswordResetMock(accountsRef.current, email),
    []
  );

  const updateProfile = useCallback(
    (input: { name: string; email: string; avatarUri?: string | null; newPassword?: string }): AuthResult => {
      if (!user) return { ok: false, error: 'Sesi pengguna tidak aktif.' };
      const { result, accounts: nextAccounts } = updateProfileMock(accountsRef.current, user, input);
      if (result.ok) {
        accountsRef.current = nextAccounts;
        setAccounts(nextAccounts);
        setUser(result.user);
      }
      return result;
    },
    [user]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      loginWithGoogle,
      register,
      requestPasswordReset,
      updateProfile,
      logout,
    }),
    [login, loginWithGoogle, logout, register, requestPasswordReset, updateProfile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
