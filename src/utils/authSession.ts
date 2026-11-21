import { StoreConfig, UserAccount } from '../types';

export const CURRENT_USER_STORAGE_KEY = 'tberina_current_user';
export const PERSISTENT_GMAIL_OWNER_STORAGE_KEY = 'tberina_persistent_gmail_owner';
export const DEFAULT_OWNER_GMAIL = 'cahyono20juli@gmail.com';

export interface PersistentGmailSession {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  loggedInAt: string;
}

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

export function isUserAccessConfigured(config: Pick<StoreConfig, 'userAccessConfigured'> | null | undefined): boolean {
  return Boolean(config?.userAccessConfigured);
}

export function resolveEffectiveUserAccount(
  user: UserAccount | null,
  config: Pick<StoreConfig, 'userAccessConfigured'> | null | undefined
): UserAccount | null {
  if (!user) return null;
  if (!isUserAccessConfigured(config)) {
    return {
      ...user,
      role: 'owner',
      allowedTabs: ROLE_DEFAULT_TABS.owner,
    };
  }
  return user;
}

export function isTabAllowedForUser(
  user: UserAccount | null,
  tabId: string,
  config?: Pick<StoreConfig, 'userAccessConfigured'> | null
): boolean {
  if (!user) return false;
  if (tabId === 'home' || tabId === 'settings') return true;
  const effective = config ? resolveEffectiveUserAccount(user, config) : user;
  if (!effective) return false;
  if (effective.role === 'owner') return true;
  if (tabId === 'pricing_settings') return false;
  if (tabId === 'excel_upload' || tabId === 'bulk_upload') {
    return (
      effective.allowedTabs.includes('excel_upload') ||
      effective.allowedTabs.includes('bulk_upload')
    );
  }
  return effective.allowedTabs.includes(tabId);
}

export function persistGmailSessionOwner(session: PersistentGmailSession | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (session) {
      localStorage.setItem(PERSISTENT_GMAIL_OWNER_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(PERSISTENT_GMAIL_OWNER_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function restoreGmailSessionOwner(): PersistentGmailSession | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(PERSISTENT_GMAIL_OWNER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistentGmailSession> | null;
    if (!parsed || typeof parsed.uid !== 'string' || typeof parsed.email !== 'string') {
      return null;
    }
    return {
      uid: parsed.uid,
      email: parsed.email.trim().toLowerCase(),
      displayName: parsed.displayName || parsed.email.split('@')[0] || 'Pengguna Google',
      photoUrl: parsed.photoUrl,
      loggedInAt: parsed.loggedInAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function restoreAuthenticatedUser(users: UserAccount[]): UserAccount | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserAccount> | null;
      if (parsed && typeof parsed.id === 'string') {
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
      }
    }

    // Fallback: restore permanent Gmail session if present on device
    const gmailSession = restoreGmailSessionOwner();
    if (gmailSession) {
      const matched = findUserByGmail(users, gmailSession.email, gmailSession.uid);
      if (matched) return matched;
      const role: UserAccount['role'] =
        gmailSession.email === DEFAULT_OWNER_GMAIL ? 'owner' : 'kasir';
      return {
        id: `usr_gmail_${gmailSession.uid.slice(0, 12)}`,
        username: gmailSession.displayName,
        email: gmailSession.email,
        firebaseUid: gmailSession.uid,
        authProvider: 'gmail',
        role,
        pin: '0000',
        allowedTabs: ROLE_DEFAULT_TABS[role],
      };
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
  userAccessConfigured?: boolean;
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

  // If user access has NOT been configured/created yet, the signed-in Google Mail owner operates as store owner
  const assignedRole: UserAccount['role'] =
    !params.userAccessConfigured || normalizedEmail === DEFAULT_OWNER_GMAIL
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
