export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatarUri?: string;
  createdAt: string;
};

export type StoredMockAccount = AuthUser & {
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };

export type ResetPasswordResult =
  | { ok: true; message: string }
  | { ok: false; error: string };
