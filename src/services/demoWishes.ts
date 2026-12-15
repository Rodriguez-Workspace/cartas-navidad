import type { Wish, WishFormInput } from '../types/wish';
import { validateImageFile, validateWishInput } from '../utils/validation';

const STORAGE_KEY = 'cartas-navidad-demo-v2';
const CHANNEL_NAME = 'cartas-navidad-demo';
const UID_SESSION_KEY = 'cartas-navidad-demo-uid';

interface StoredDemoWish {
  id: string;
  personName: string;
  personKey: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  imageStoragePath: null;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

const SEED_WISHES: StoredDemoWish[] = [
  {
    id: 'demo-1',
    personName: 'María',
    personKey: 'maría',
    title: 'Audífonos inalámbricos con cancelación de ruido',
    description: 'Color crema o negro mate, ideales para estudiar y viajar.',
    link: 'https://www.amazon.com/s?k=audifonos+inalambricos',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    imageStoragePath: null,
    createdByUid: 'demo-seed-maria',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'demo-2',
    personName: 'Carlos',
    personKey: 'carlos',
    title: 'Set Lego Star Wars Halcón Milenario',
    description: 'Cualquier edición mediana para armar en vacaciones.',
    link: 'https://www.lego.com/es-mx',
    imageUrl: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=900&q=80',
    imageStoragePath: null,
    createdByUid: 'demo-seed-carlos',
    createdAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
  },
  {
    id: 'demo-3',
    personName: 'Sofía',
    personKey: 'sofía',
    title: 'Suéter tejido oversize verde pino',
    description: 'Talla M, cuello redondo y tela suave.',
    link: 'https://www.zara.com',
    imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    imageStoragePath: null,
    createdByUid: 'demo-seed-sofia',
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 'demo-4',
    personName: 'María',
    personKey: 'maría',
    title: 'Libro: Hábitos Atómicos (tapa dura)',
    description: 'Edición en español, tapa dura si es posible.',
    link: 'https://www.casadellibro.com',
    imageUrl: '',
    imageStoragePath: null,
    createdByUid: 'demo-seed-maria',
    createdAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
];

export function getDemoUid(): string {
  let uid = sessionStorage.getItem(UID_SESSION_KEY);
  if (!uid) {
    uid = `demo-user-${crypto.randomUUID().slice(0, 8)}`;
    sessionStorage.setItem(UID_SESSION_KEY, uid);
  }
  return uid;
}

function hydrate(item: StoredDemoWish): Wish {
  return {
    ...item,
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  };
}

function readStore(): Wish[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_WISHES));
    return SEED_WISHES.map(hydrate);
  }
  try {
    const parsed = JSON.parse(raw) as StoredDemoWish[];
    return parsed
      .map(hydrate)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_WISHES));
    return SEED_WISHES.map(hydrate);
  }
}

function writeStore(wishes: Wish[]): void {
  const serialized: StoredDemoWish[] = wishes.map((w) => ({
    ...w,
    imageStoragePath: null,
    createdAt: w.createdAt.toISOString(),
    updatedAt: w.updatedAt.toISOString(),
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
}

function notifyChannel(addedWishId?: string): void {
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type: 'sync', addedWishId: addedWishId ?? null });
    channel.close();
  }
  window.dispatchEvent(
    new CustomEvent('cartas-demo-sync', { detail: { addedWishId: addedWishId ?? null } }),
  );
}

function fileToDataUrl(file: File, onProgress?: (pct: number) => void): Promise<string> {
  const err = validateImageFile(file);
  if (err) {
    return Promise.reject(new Error(err));
  }
  onProgress?.(50);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      onProgress?.(100);
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });
}

export function subscribeToDemoWishes(
  onData: (wishes: Wish[], meta: { fromCache: boolean; addedFromOthers: Wish[] }) => void,
  currentUid: string,
): () => void {
  const emit = (addedWishId?: string | null) => {
    const wishes = readStore();
    const addedWish = addedWishId
      ? wishes.find((w) => w.id === addedWishId && w.createdByUid !== currentUid)
      : undefined;
    onData(wishes, {
      fromCache: false,
      addedFromOthers: addedWish ? [addedWish] : [],
    });
  };

  emit(null);

  const channel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  if (channel) {
    channel.onmessage = (event: MessageEvent<{ addedWishId?: string | null }>) => {
      emit(event.data?.addedWishId);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      emit(null);
    }
  };

  const handleLocalSync = () => {
    emit(null);
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener('cartas-demo-sync', handleLocalSync);

  return () => {
    channel?.close();
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('cartas-demo-sync', handleLocalSync);
  };
}

export async function createDemoWish(
  input: WishFormInput,
  uid: string,
  photoFile: File | null,
  onUploadProgress?: (pct: number) => void,
): Promise<string> {
  const validation = validateWishInput(photoFile ? { ...input, imageUrl: '' } : input);
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Revisa los campos del formulario.';
    throw new Error(firstError);
  }

  const imageUrl = photoFile
    ? await fileToDataUrl(photoFile, onUploadProgress)
    : validation.sanitized.imageUrl;

  const now = new Date();
  const newWish: Wish = {
    id: `demo-${crypto.randomUUID().slice(0, 8)}`,
    personName: validation.sanitized.personName,
    personKey: validation.sanitized.personKey,
    title: validation.sanitized.title,
    description: validation.sanitized.description,
    link: validation.sanitized.link,
    imageUrl,
    imageStoragePath: null,
    createdByUid: uid,
    createdAt: now,
    updatedAt: now,
  };

  const current = readStore();
  writeStore([newWish, ...current]);
  notifyChannel(newWish.id);
  return newWish.id;
}

export async function updateDemoWish(
  existing: Wish,
  input: WishFormInput,
  options: {
    photoFile: File | null;
    removePhoto: boolean;
    onUploadProgress?: (pct: number) => void;
  },
): Promise<void> {
  const isPreservingLocalUpload =
    !options.photoFile &&
    !options.removePhoto &&
    input.imageUrl.startsWith('data:image/') &&
    input.imageUrl === existing.imageUrl;

  const validation = validateWishInput(
    options.photoFile || isPreservingLocalUpload ? { ...input, imageUrl: '' } : input,
  );
  if (!validation.valid) {
    const firstError = Object.values(validation.errors)[0] ?? 'Revisa los campos del formulario.';
    throw new Error(firstError);
  }

  let nextImageUrl = validation.sanitized.imageUrl;
  if (options.photoFile) {
    nextImageUrl = await fileToDataUrl(options.photoFile, options.onUploadProgress);
  } else if (options.removePhoto) {
    nextImageUrl = '';
  } else if (isPreservingLocalUpload) {
    nextImageUrl = existing.imageUrl;
  }

  const current = readStore();
  const updated = current.map((item) =>
    item.id === existing.id
      ? {
          ...item,
          personName: validation.sanitized.personName,
          personKey: validation.sanitized.personKey,
          title: validation.sanitized.title,
          description: validation.sanitized.description,
          link: validation.sanitized.link,
          imageUrl: nextImageUrl,
          updatedAt: new Date(),
        }
      : item,
  );
  writeStore(updated);
  notifyChannel();
}

export async function deleteDemoWish(wish: Wish): Promise<void> {
  const current = readStore();
  writeStore(current.filter((item) => item.id !== wish.id));
  notifyChannel();
}
