import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Wish, WishFormInput } from '../types/wish';
import { deleteWishImage, uploadWishImage } from '../utils/imageUpload';
import { isWishCategory, validateWishInput } from '../utils/validation';

export interface SnapshotMeta {
  fromCache: boolean;
  addedFromOthers: Wish[];
}

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  return new Date();
}

function mapWishDoc(snap: QueryDocumentSnapshot<DocumentData>): Wish {
  const data = snap.data({ serverTimestamps: 'estimate' });
  const rawCategory = typeof data.category === 'string' ? data.category : 'Otros';

  return {
    id: snap.id,
    personName: typeof data.personName === 'string' ? data.personName : 'Anónimo',
    personKey: typeof data.personKey === 'string' ? data.personKey : 'anonimo',
    title: typeof data.title === 'string' ? data.title : 'Regalo',
    description: typeof data.description === 'string' ? data.description : '',
    link: typeof data.link === 'string' ? data.link : '',
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    imageStoragePath: typeof data.imageStoragePath === 'string' ? data.imageStoragePath : null,
    category: isWishCategory(rawCategory) ? rawCategory : 'Otros',
    createdByUid: typeof data.createdByUid === 'string' ? data.createdByUid : '',
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export function subscribeToWishes(
  onData: (wishes: Wish[], meta: SnapshotMeta) => void,
  onError: (error: Error) => void,
  currentUid: string | null,
): () => void {
  if (!db) {
    onError(new Error('Cloud Firestore no está configurado.'));
    return () => {};
  }

  let hasInitialServerSnapshot = false;
  const wishesQuery = query(collection(db, 'wishes'), orderBy('createdAt', 'desc'));

  return onSnapshot(
    wishesQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      const wishes = snapshot.docs.map(mapWishDoc);
      const addedFromOthers: Wish[] = [];

      if (hasInitialServerSnapshot && !snapshot.metadata.fromCache) {
        for (const change of snapshot.docChanges()) {
          if (change.type === 'added') {
            const wish = mapWishDoc(change.doc);
            if (!currentUid || wish.createdByUid !== currentUid) {
              addedFromOthers.push(wish);
            }
          }
        }
      }

      if (!snapshot.metadata.fromCache) {
        hasInitialServerSnapshot = true;
      }

      onData(wishes, {
        fromCache: snapshot.metadata.fromCache,
        addedFromOthers,
      });
    },
    (error) => {
      onError(error);
    },
  );
}

export async function createWish(
  input: WishFormInput,
  uid: string,
  photoFile: File | null,
  onUploadProgress?: (pct: number) => void,
): Promise<string> {
  if (!db) {
    throw new Error('Cloud Firestore no está configurado.');
  }

  const validation = validateWishInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Revisa los campos del formulario.';
    throw new Error(firstError);
  }

  const wishRef = doc(collection(db, 'wishes'));
  let imageUrl = validation.sanitized.imageUrl;
  let imageStoragePath: string | null = null;

  if (photoFile) {
    const uploaded = await uploadWishImage(wishRef.id, uid, photoFile, onUploadProgress);
    imageUrl = uploaded.imageUrl;
    imageStoragePath = uploaded.imageStoragePath;
  }

  try {
    await setDoc(wishRef, {
      personName: validation.sanitized.personName,
      personKey: validation.sanitized.personKey,
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      link: validation.sanitized.link,
      imageUrl,
      imageStoragePath,
      category: validation.sanitized.category,
      createdByUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return wishRef.id;
  } catch (error) {
    await deleteWishImage(imageStoragePath);
    throw error;
  }
}

export async function updateWish(
  existing: Wish,
  input: WishFormInput,
  uid: string,
  options: {
    photoFile: File | null;
    removePhoto: boolean;
    onUploadProgress?: (pct: number) => void;
  },
): Promise<void> {
  if (!db) {
    throw new Error('Cloud Firestore no está configurado.');
  }

  const validation = validateWishInput(input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Revisa los campos del formulario.';
    throw new Error(firstError);
  }

  let nextImageUrl = validation.sanitized.imageUrl;
  let nextImageStoragePath: string | null = existing.imageStoragePath;
  let newlyUploadedPath: string | null = null;
  let shouldDeleteOldImage = false;

  if (options.photoFile) {
    const uploaded = await uploadWishImage(
      existing.id,
      uid,
      options.photoFile,
      options.onUploadProgress,
    );
    nextImageUrl = uploaded.imageUrl;
    nextImageStoragePath = uploaded.imageStoragePath;
    newlyUploadedPath = uploaded.imageStoragePath;
    shouldDeleteOldImage = Boolean(existing.imageStoragePath);
  } else if (options.removePhoto) {
    nextImageUrl = '';
    nextImageStoragePath = null;
    shouldDeleteOldImage = Boolean(existing.imageStoragePath);
  } else if (nextImageUrl !== existing.imageUrl) {
    nextImageStoragePath = null;
    shouldDeleteOldImage = Boolean(existing.imageStoragePath);
  }

  try {
    await updateDoc(doc(db, 'wishes', existing.id), {
      personName: validation.sanitized.personName,
      personKey: validation.sanitized.personKey,
      title: validation.sanitized.title,
      description: validation.sanitized.description,
      link: validation.sanitized.link,
      imageUrl: nextImageUrl,
      imageStoragePath: nextImageStoragePath,
      category: validation.sanitized.category,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteWishImage(newlyUploadedPath);
    throw error;
  }

  if (shouldDeleteOldImage && existing.imageStoragePath) {
    await deleteWishImage(existing.imageStoragePath);
  }
}

export async function deleteWish(wish: Wish): Promise<void> {
  if (!db) {
    throw new Error('Cloud Firestore no está configurado.');
  }

  await deleteDoc(doc(db, 'wishes', wish.id));
  await deleteWishImage(wish.imageStoragePath);
}
