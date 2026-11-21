import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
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
import { DEFAULT_OWNER_GMAIL } from '../utils/authSession';
import { UserAccount } from '../types';

export interface FirestoreUserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  role: UserAccount['role'];
  photoUrl?: string;
}

const gmailProvider = new GoogleAuthProvider();
gmailProvider.addScope('email');
gmailProvider.addScope('profile');
gmailProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGmailPopup(): Promise<{
  firebaseUser: User;
  email: string;
  displayName: string;
  photoUrl?: string;
  existingProfile: FirestoreUserProfileDoc | null;
}> {
  try {
    const result = await signInWithPopup(auth, gmailProvider);
    const fbUser = result.user;
    const email = (fbUser.email || '').trim().toLowerCase();
    if (!email) {
      throw new Error('Akun Google tidak memiliki alamat email yang valid.');
    }

    const displayName = (fbUser.displayName || email.split('@')[0] || 'Pengguna Gmail').slice(0, 100);
    const photoUrl = fbUser.photoURL ? fbUser.photoURL.slice(0, 500) : undefined;

    let existingProfile: FirestoreUserProfileDoc | null = null;
    const profilePath = `users/${fbUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      if (snap.exists()) {
        existingProfile = snap.data() as FirestoreUserProfileDoc;
      }
    } catch (err) {
      // Surface permission errors via handleFirestoreError; fallback cleanly only if offline
      if (err instanceof Error && err.message.includes('the client is offline')) {
        existingProfile = null;
      } else {
        handleFirestoreError(err, OperationType.GET, profilePath);
      }
    }

    return {
      firebaseUser: fbUser,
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
    };
    wrapped.code = friendly.code;
    wrapped.isCancelled = friendly.isCancelled;
    throw wrapped;
  }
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
      email === DEFAULT_OWNER_GMAIL ? 'owner' : 'kasir';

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
  try {
    await signOut(auth);
  } catch {
    // ignore signout error if already signed out
  }
}
