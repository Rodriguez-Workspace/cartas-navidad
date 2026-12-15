import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { getFirebaseStorage } from '../lib/firebase';
import { validateImageFile } from './validation';

const MAX_DIMENSION = 1600;

interface PreparedImage {
  blob: Blob;
  contentType: string;
  ext: string;
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

export async function compressImageIfNeeded(file: File): Promise<PreparedImage> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (file.type === 'image/gif') {
    return { blob: file, contentType: 'image/gif', ext: 'gif' };
  }

  try {
    const img = await loadHtmlImage(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return fallbackOriginal(file);
    }

    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await canvasToBlob(canvas, 'image/webp', 0.85);
    if (webpBlob && webpBlob.size > 0 && webpBlob.size <= file.size) {
      return { blob: webpBlob, contentType: 'image/webp', ext: 'webp' };
    }

    const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', 0.86);
    if (jpegBlob && jpegBlob.size > 0 && jpegBlob.size < file.size) {
      return { blob: jpegBlob, contentType: 'image/jpeg', ext: 'jpg' };
    }

    return fallbackOriginal(file);
  } catch {
    return fallbackOriginal(file);
  }
}

function fallbackOriginal(file: File): PreparedImage {
  const extMap: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  return {
    blob: file,
    contentType: file.type,
    ext: extMap[file.type] ?? 'jpg',
  };
}

export async function uploadWishImage(
  wishId: string,
  uid: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<{ imageUrl: string; imageStoragePath: string }> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error(
      'Cloud Storage no está configurado en este proyecto. Puedes pegar una URL de imagen externa.',
    );
  }

  const prepared = await compressImageIfNeeded(file);
  const fileName = `${crypto.randomUUID()}.${prepared.ext}`;
  const imageStoragePath = `wishes/${wishId}/${fileName}`;
  const storageRef = ref(storage, imageStoragePath);

  await new Promise<void>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, prepared.blob, {
      contentType: prepared.contentType,
      customMetadata: { ownerUid: uid },
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => reject(error),
      () => resolve(),
    );
  });

  const imageUrl = await getDownloadURL(storageRef);
  return { imageUrl, imageStoragePath };
}

export async function deleteWishImage(storagePath: string | null): Promise<void> {
  const storage = getFirebaseStorage();
  if (!storage || !storagePath) {
    return;
  }

  try {
    await deleteObject(ref(storage, storagePath));
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code !== 'storage/object-not-found') {
      console.warn('No se pudo eliminar la imagen anterior de Storage:', error);
    }
  }
}
