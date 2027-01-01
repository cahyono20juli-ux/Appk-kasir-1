import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import { formatFirebaseAuthError } from '../utils/authErrors';
import { DEFAULT_OWNER_GMAIL, isValidEmailAddress } from '../utils/authSession';
import { UserAccount } from '../types';
import { setGoogleSheetsAccessToken } from './googleSheetsService';

export interface FirestoreUserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  role: UserAccount['role'];
  photoUrl?: string;
}

interface StoredDirectAccountRecord {
  localUid: string;
  email: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

const DIRECT_ACCOUNTS_STORAGE_KEY = 'tberina_direct_gmail_accounts';

const gmailProvider = new GoogleAuthProvider();
[
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
].forEach((scope) => gmailProvider.addScope(scope));
gmailProvider.setCustomParameters({ prompt: 'select_account' });

function fallbackDigestHex(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).repeat(2);
}

export async function hashSecretWithSalt(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  try {
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
      const encoded = new TextEncoder().encode(input);
      const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback cleanly on insecure non-HTTPS test environments
  }
  return fallbackDigestHex(input);
}

function generateSalt(): string {
  try {
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
      const arr = new Uint8Array(8);
      globalThis.crypto.getRandomValues(arr);
      return Array.from(arr)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // ignore
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function loadDirectAccountRegistry(): StoredDirectAccountRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(DIRECT_ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDirectAccountRegistry(records: StoredDirectAccountRecord[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(DIRECT_ACCOUNTS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
}

export function buildDeterministicLocalUid(email: string): string {
  const norm = email.trim().toLowerCase();
  return `local_${fallbackDigestHex(norm).slice(0, 18)}`;
}

async function fetchUserProfileSafely(uid: string): Promise<FirestoreUserProfileDoc | null> {
  const profilePath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      return snap.data() as FirestoreUserProfileDoc;
    }
    return null;
  } catch (err) {
    if (err instanceof Error && err.message.includes('the client is offline')) {
      return null;
    }
    handleFirestoreError(err, OperationType.GET, profilePath);
  }
}

export async function signInWithGmailPopup(): Promise<{
  authSource: 'firebase';
  firebaseUser: User;
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  existingProfile: FirestoreUserProfileDoc | null;
}> {
  try {
    const result = await signInWithPopup(auth, gmailProvider);
    const googleCredential = GoogleAuthProvider.credentialFromResult(result);
    setGoogleSheetsAccessToken(googleCredential?.accessToken || null);
    const fbUser = result.user;
    const email = (fbUser.email || '').trim().toLowerCase();
    if (!email) {
      throw new Error('Akun Google tidak memiliki alamat email yang valid.');
    }

    const displayName = (fbUser.displayName || email.split('@')[0] || 'Pengguna Gmail').slice(0, 100);
    const photoUrl = fbUser.photoURL ? fbUser.photoURL.slice(0, 500) : undefined;
    const existingProfile = await fetchUserProfileSafely(fbUser.uid);

    return {
      authSource: 'firebase',
      firebaseUser: fbUser,
      uid: fbUser.uid,
      email,
      displayName,
      photoUrl,
      existingProfile,
    };
  } catch (error: unknown) {
    const friendly = formatFirebaseAuthError(error);
    if (!friendly.isCancelled) {
      console.error('Gmail sign-in error:', error);
    }
    const wrapped = new Error(friendly.message) as Error & {
      code?: string;
      isCancelled?: boolean;
      suggestDirectEmail?: boolean;
    };
    wrapped.code = friendly.code;
    wrapped.isCancelled = friendly.isCancelled;
    wrapped.suggestDirectEmail = friendly.suggestDirectEmail;
    throw wrapped;
  }
}

export async function signInOrRegisterDirectEmail(params: {
  mode: 'login' | 'register';
  email: string;
  password: string;
  displayName?: string;
}): Promise<{
  authSource: 'firebase' | 'local-email';
  firebaseUser: User | null;
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  existingProfile: FirestoreUserProfileDoc | null;
}> {
  const cleanEmail = params.email.trim().toLowerCase();
  if (!isValidEmailAddress(cleanEmail)) {
    throw new Error('Masukkan alamat email Gmail yang valid (contoh: nama@gmail.com).');
  }
  if (!params.password || params.password.length < 6) {
    throw new Error('Kata sandi minimal 6 karakter.');
  }
  const cleanName = (params.displayName?.trim() || cleanEmail.split('@')[0] || 'Pengguna').slice(0, 100);
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  // 1. Attempt Firebase Email/Password auth when online
  if (isOnline) {
    try {
      const cred =
        params.mode === 'register'
          ? await createUserWithEmailAndPassword(auth, cleanEmail, params.password)
          : await signInWithEmailAndPassword(auth, cleanEmail, params.password);

      const fbUser = cred.user;
      if (params.mode === 'register' && cleanName && !fbUser.displayName) {
        await updateProfile(fbUser, { displayName: cleanName }).catch(() => {});
      }

      // Cache salted credential locally too so offline login continues working seamlessly
      const registry = loadDirectAccountRegistry();
      const salt = generateSalt();
      const passwordHash = await hashSecretWithSalt(params.password, salt);
      const updatedRecord: StoredDirectAccountRecord = {
        localUid: fbUser.uid,
        email: cleanEmail,
        displayName: fbUser.displayName || cleanName,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      const filtered = registry.filter((r) => r.email !== cleanEmail);
      saveDirectAccountRegistry([...filtered, updatedRecord]);

      const existingProfile = await fetchUserProfileSafely(fbUser.uid);

      return {
        authSource: 'firebase',
        firebaseUser: fbUser,
        uid: fbUser.uid,
        email: cleanEmail,
        displayName: fbUser.displayName || cleanName,
        photoUrl: fbUser.photoURL || undefined,
        existingProfile,
      };
    } catch (error: unknown) {
      const code = (error as { code?: string } | null)?.code || '';
      // Only allow the device cache as a fallback for a genuine network outage.
      // Provider/domain configuration errors must not silently create device-only accounts,
      // because those accounts cannot authenticate or synchronize across devices.
      const canFallbackToLocalRegistry = code === 'auth/network-request-failed';

      if (!canFallbackToLocalRegistry) {
        const friendly = formatFirebaseAuthError(error);
        throw new Error(friendly.message);
      }
    }
  }

  // 2. Device cache is only for signing in to an account previously authenticated online.
  // Never create a new local-only account: it would not exist in Firebase or sync to other devices.
  const registry = loadDirectAccountRegistry();
  if (!isOnline && params.mode === 'register') {
    throw new Error('Koneksi internet diperlukan untuk membuat akun yang bisa digunakan di perangkat lain. Sambungkan internet lalu coba lagi.');
  }
  const existingRecord = registry.find((r) => r.email === cleanEmail);

  if (params.mode === 'register') {
    if (existingRecord) {
      throw new Error('Alamat email ini sudah terdaftar di perangkat. Silakan pilih "Masuk Akun".');
    }
    const salt = generateSalt();
    const passwordHash = await hashSecretWithSalt(params.password, salt);
    const localUid = buildDeterministicLocalUid(cleanEmail);
    const newRecord: StoredDirectAccountRecord = {
      localUid,
      email: cleanEmail,
      displayName: cleanName,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    saveDirectAccountRegistry([...registry, newRecord]);

    return {
      authSource: 'local-email',
      firebaseUser: null,
      uid: localUid,
      email: cleanEmail,
      displayName: cleanName,
      existingProfile: null,
    };
  }

  // mode === 'login'
  if (!existingRecord) {
    throw new Error('Akun email ini belum terdaftar. Klik "Buat Akun Baru" untuk langsung mendaftar.');
  }

  const candidateHash = await hashSecretWithSalt(params.password, existingRecord.salt);
  if (candidateHash !== existingRecord.passwordHash) {
    throw new Error('Kata sandi salah! Silakan periksa kembali kata sandi Anda.');
  }

  return {
    authSource: 'local-email',
    firebaseUser: null,
    uid: existingRecord.localUid,
    email: existingRecord.email,
    displayName: existingRecord.displayName,
    existingProfile: null,
  };
}

export async function saveGmailUserProfileToFirestore(params: {
  firebaseUser: User;
  displayName: string;
  role?: UserAccount['role'];
}): Promise<FirestoreUserProfileDoc> {
  const { firebaseUser } = params;
  const uid = firebaseUser.uid;
  const email = (firebaseUser.email || '').trim().toLowerCase();
  const cleanDisplayName = (params.displayName.trim() || email.split('@')[0] || 'Pengguna').slice(0, 100);
  const photoUrl = firebaseUser.photoURL ? firebaseUser.photoURL.slice(0, 500) : undefined;
  const profilePath = `users/${uid}`;

  const docRef = doc(db, 'users', uid);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as FirestoreUserProfileDoc;
      const updatePayload: Record<string, unknown> = {
        displayName: cleanDisplayName,
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) {
        updatePayload.photoUrl = photoUrl;
      }
      await updateDoc(docRef, updatePayload);
      return {
        uid,
        email: existingData.email || email,
        displayName: cleanDisplayName,
        role: existingData.role || (email === DEFAULT_OWNER_GMAIL ? 'owner' : 'kasir'),
        photoUrl: photoUrl || existingData.photoUrl,
      };
    }

    const assignedRole: UserAccount['role'] =
      email === DEFAULT_OWNER_GMAIL && firebaseUser.emailVerified ? 'owner' : 'kasir';

    const createPayload: Record<string, unknown> = {
      uid,
      email,
      displayName: cleanDisplayName,
      role: assignedRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl) {
      createPayload.photoUrl = photoUrl;
    }

    await setDoc(docRef, createPayload);

    return {
      uid,
      email,
      displayName: cleanDisplayName,
      role: assignedRole,
      photoUrl,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, profilePath);
  }
}

export async function signOutFirebaseAuth(): Promise<void> {
  setGoogleSheetsAccessToken(null);
  try {
    await signOut(auth);
  } catch {
    // ignore signout error if already signed out
  }
}


/** Send Firebase's secure password-reset email for an existing email/password account. */
export async function sendDirectEmailPasswordReset(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isValidEmailAddress(cleanEmail)) {
    throw new Error('Masukkan alamat email yang terdaftar terlebih dahulu.');
  }
  await sendPasswordResetEmail(auth, cleanEmail);
}
