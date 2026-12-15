import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage | null;
}

let services: FirebaseServices | null = null;
let initPromise: Promise<FirebaseServices | null> | null = null;
let authPromise: Promise<string> | null = null;

function nonEmpty(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function getEnvConfig(): FirebaseWebConfig | null {
  const apiKey = nonEmpty(import.meta.env.VITE_FIREBASE_API_KEY);
  const authDomain = nonEmpty(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN);
  const projectId = nonEmpty(import.meta.env.VITE_FIREBASE_PROJECT_ID);
  const storageBucket = nonEmpty(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET);
  const messagingSenderId = nonEmpty(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID);
  const appId = nonEmpty(import.meta.env.VITE_FIREBASE_APP_ID);

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: storageBucket || undefined,
    messagingSenderId: messagingSenderId || undefined,
    appId,
  };
}

async function fetchHostingConfig(): Promise<FirebaseWebConfig | null> {
  try {
    const response = await fetch('/__/firebase/init.json', {
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return null;
    }

    const data = (await response.json()) as Record<string, unknown>;
    const apiKey = nonEmpty(data.apiKey);
    const projectId = nonEmpty(data.projectId);
    const appId = nonEmpty(data.appId);

    if (!apiKey || !projectId || !appId) {
      return null;
    }

    const authDomain = nonEmpty(data.authDomain) || `${projectId}.firebaseapp.com`;
    const storageBucket = nonEmpty(data.storageBucket) || undefined;
    const messagingSenderId = nonEmpty(data.messagingSenderId) || undefined;

    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
    };
  } catch {
    return null;
  }
}

function createFirestore(app: FirebaseApp): Firestore {
  try {
    return initializeFirestore(app, {
      experimentalForceLongPolling: true,
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('already been called')) {
      return getFirestore(app);
    }
    try {
      return initializeFirestore(app, {
        experimentalForceLongPolling: true,
      });
    } catch {
      return getFirestore(app);
    }
  }
}

export async function initFirebase(): Promise<FirebaseServices | null> {
  if (services) {
    return services;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const config = getEnvConfig() ?? (await fetchHostingConfig());
      if (!config) {
        return null;
      }

      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      const auth = getAuth(app);
      const db = createFirestore(app);
      const storage = config.storageBucket ? getStorage(app) : null;

      services = { app, auth, db, storage };
      return services;
    })();
  }

  return initPromise;
}

export function getDb(): Firestore | null {
  return services?.db ?? null;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  return services?.storage ?? null;
}

export async function ensureAnonymousAuth(): Promise<string> {
  const ready = await initFirebase();
  if (!ready) {
    throw new Error('Firebase no está configurado todavía.');
  }

  await ready.auth.authStateReady();

  if (ready.auth.currentUser) {
    return ready.auth.currentUser.uid;
  }
  if (!authPromise) {
    authPromise = signInAnonymously(ready.auth)
      .then((credential) => credential.user.uid)
      .finally(() => {
        authPromise = null;
      });
  }
  return authPromise;
}
