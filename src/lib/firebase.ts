import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  signInAnonymously,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

export const isUsingEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

export const isFirebaseConfigured = Boolean(
  !isDemoMode &&
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

const globalScope = globalThis as typeof globalThis & {
  __cartasEmulatorsConnected?: boolean;
};

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = firebaseConfig.storageBucket ? getStorage(app) : null;

  if (isUsingEmulators && !globalScope.__cartasEmulatorsConnected) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    if (storage) {
      connectStorageEmulator(storage, '127.0.0.1', 9199);
    }
    globalScope.__cartasEmulatorsConnected = true;
  }
}

export { app, auth, db, storage };

let authPromise: Promise<string> | null = null;

export async function ensureAnonymousAuth(): Promise<string> {
  if (!auth) {
    throw new Error('Firebase no está configurado todavía.');
  }
  if (auth.currentUser) {
    return auth.currentUser.uid;
  }
  if (!authPromise) {
    authPromise = signInAnonymously(auth)
      .then((credential) => credential.user.uid)
      .finally(() => {
        authPromise = null;
      });
  }
  return authPromise;
}
