import { UserAccount } from '../types';

export const CURRENT_USER_STORAGE_KEY = 'tberina_current_user';
export const DEFAULT_OWNER_GMAIL = 'cahyono20juli@gmail.com';

export const ROLE_DEFAULT_TABS: Record<UserAccount['role'], string[]> = {
  owner: [
    'home',
    'cashier',
    'quotations',
    'inventory',
    'purchases',
    'customers',
    'deposit',
    'attendance',
    'reports',
    'expenses',
    'pricing_settings',
    'sheets',
    'bulk_upload',
    'settings',
    'backup',
  ],
  admin: [
    'home',
    'cashier',
    'quotations',
    'inventory',
    'purchases',
    'customers',
    'deposit',
    'attendance',
    'sheets',
    'settings',
  ],
  kasir: [
    'home',
    'cashier',
    'quotations',
    'customers',
    'deposit',
    'attendance',
    'settings',
  ],
};

export function isValidEmailAddress(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function restoreAuthenticatedUser(users: UserAccount[]): UserAccount | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserAccount> | null;
    if (!parsed || typeof parsed.id !== 'string') return null;
    const matchedById = users.find((u) => u.id === parsed.id);
    if (matchedById) return matchedById;
    if (parsed.email) {
      const normalized = parsed.email.trim().toLowerCase();
      const matchedByEmail = users.find(
        (u) => u.email?.trim().toLowerCase() === normalized
      );
      if (matchedByEmail) return matchedByEmail;
    }
    if (parsed.authProvider === 'gmail' && parsed.email && parsed.username && parsed.role) {
      return parsed as UserAccount;
    }
    return null;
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

export function findUserByGmail(
  users: UserAccount[],
  email: string,
  firebaseUid?: string
): UserAccount | undefined {
  const normalizedEmail = email.trim().toLowerCase();
  return users.find(
    (u) =>
      (firebaseUid && u.firebaseUid === firebaseUid) ||
      (u.email && u.email.trim().toLowerCase() === normalizedEmail)
  );
}

export function resolveGmailUserAccount(params: {
  users: UserAccount[];
  firebaseUid: string;
  email: string;
  displayName?: string;
  pin?: string;
  roleOverride?: UserAccount['role'];
}): {
  user: UserAccount;
  isNew: boolean;
  nextUsers: UserAccount[];
} {
  const normalizedEmail = params.email.trim().toLowerCase();
  const existing = findUserByGmail(params.users, normalizedEmail, params.firebaseUid);

  if (existing) {
    const updatedExisting: UserAccount = {
      ...existing,
      email: existing.email || normalizedEmail,
      firebaseUid: existing.firebaseUid || params.firebaseUid,
      authProvider: existing.authProvider || 'gmail',
      username: params.displayName?.trim() || existing.username,
    };
    const nextUsers = params.users.map((u) =>
      u.id === existing.id ? updatedExisting : u
    );
    return { user: updatedExisting, isNew: false, nextUsers };
  }

  const assignedRole: UserAccount['role'] =
    normalizedEmail === DEFAULT_OWNER_GMAIL
      ? 'owner'
      : params.roleOverride || 'kasir';

  const cleanPin =
    params.pin && /^\d{4}$/.test(params.pin) ? params.pin : '0000';
  const cleanName =
    params.displayName?.trim() ||
    normalizedEmail.split('@')[0] ||
    'Pengguna Gmail';

  const newUser: UserAccount = {
    id: `usr_gmail_${params.firebaseUid.slice(0, 12)}_${Date.now().toString(36)}`,
    username: cleanName,
    email: normalizedEmail,
    firebaseUid: params.firebaseUid,
    authProvider: 'gmail',
    role: assignedRole,
    pin: cleanPin,
    allowedTabs: ROLE_DEFAULT_TABS[assignedRole],
  };

  return {
    user: newUser,
    isNew: true,
    nextUsers: [...params.users, newUser],
  };
}

export function isSessionAuthenticated(user: UserAccount | null | undefined): user is UserAccount {
  return Boolean(user && typeof user.id === 'string' && user.id.trim().length > 0);
}
