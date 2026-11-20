import { UserAccount } from '../types';

export const CURRENT_USER_STORAGE_KEY = 'tberina_current_user';

export function restoreAuthenticatedUser(users: UserAccount[]): UserAccount | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserAccount> | null;
    if (!parsed || typeof parsed.id !== 'string') return null;
    const matched = users.find((u) => u.id === parsed.id);
    return matched || null;
  } catch {
    return null;
  }
}

export function persistAuthenticatedUser(user: UserAccount | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (user) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function authenticateUserWithPin(
  users: UserAccount[],
  userId: string,
  pin: string
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const user = users.find((u) => u.id === userId);
  if (!user) {
    return { ok: false, error: 'Akun pengguna tidak ditemukan.' };
  }
  if (!pin || pin.length < 4) {
    return { ok: false, error: 'Masukkan 4 digit PIN untuk masuk.' };
  }
  if (user.pin !== pin) {
    return { ok: false, error: 'PIN salah! Silakan periksa kembali PIN Anda.' };
  }
  return { ok: true, user };
}

export function isSessionAuthenticated(user: UserAccount | null | undefined): user is UserAccount {
  return Boolean(user && typeof user.id === 'string' && user.id.trim().length > 0);
}
