import {
  WISH_CATEGORIES,
  type PersonSummary,
  type Wish,
  type WishCategory,
  type WishFormInput,
  type WishSortOption,
} from '../types/wish';

export const MAX_PERSON_NAME_LENGTH = 80;
export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_URL_LENGTH = 2048;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export function normalizeDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function normalizePersonKey(name: string): string {
  return normalizeDisplayName(name).toLowerCase();
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isWishCategory(value: string): value is WishCategory {
  return (WISH_CATEGORIES as readonly string[]).includes(value);
}

export interface SanitizedWishInput {
  personName: string;
  personKey: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  category: WishCategory;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof WishFormInput, string>>;
  sanitized: SanitizedWishInput;
}

export function validateWishInput(input: WishFormInput): ValidationResult {
  const errors: Partial<Record<keyof WishFormInput, string>> = {};

  const personName = normalizeDisplayName(input.personName);
  const personKey = normalizePersonKey(input.personName);
  const title = normalizeDisplayName(input.title);
  const description = input.description.trim();
  const link = input.link.trim();
  const imageUrl = input.imageUrl.trim();
  const category: WishCategory = isWishCategory(input.category) ? input.category : 'Otros';

  if (!personName) {
    errors.personName = 'Escribe el nombre de quien pide el regalo.';
  } else if (personName.length > MAX_PERSON_NAME_LENGTH) {
    errors.personName = `El nombre no puede superar ${MAX_PERSON_NAME_LENGTH} caracteres.`;
  }

  if (!title) {
    errors.title = 'Escribe qué regalo deseas pedir.';
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `El regalo no puede superar ${MAX_TITLE_LENGTH} caracteres.`;
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Los detalles no pueden superar ${MAX_DESCRIPTION_LENGTH} caracteres.`;
  }

  if (link) {
    if (link.length > MAX_URL_LENGTH) {
      errors.link = `El enlace no puede superar ${MAX_URL_LENGTH} caracteres.`;
    } else if (!isValidHttpUrl(link)) {
      errors.link = 'Ingresa una URL válida que empiece con https:// o http://.';
    }
  }

  if (imageUrl) {
    if (imageUrl.length > MAX_URL_LENGTH) {
      errors.imageUrl = `El enlace de la imagen no puede superar ${MAX_URL_LENGTH} caracteres.`;
    } else if (!isValidHttpUrl(imageUrl)) {
      errors.imageUrl = 'Ingresa una URL de imagen válida (https:// o http://).';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      personName,
      personKey,
      title,
      description,
      link,
      imageUrl,
      category,
    },
  };
}

export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Formato no compatible. Usa una imagen JPG, PNG, WebP o GIF.';
  }
  if (file.size <= 0) {
    return 'El archivo de imagen está vacío.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'La foto supera el límite de 5 MB.';
  }
  return null;
}

export function derivePeopleSummaries(wishes: Wish[]): PersonSummary[] {
  const grouped = new Map<string, PersonSummary>();

  for (const wish of wishes) {
    const existing = grouped.get(wish.personKey);
    if (!existing) {
      grouped.set(wish.personKey, {
        personKey: wish.personKey,
        personName: wish.personName,
        count: 1,
        latestAt: wish.createdAt,
      });
      continue;
    }

    existing.count += 1;
    if (wish.createdAt.getTime() >= existing.latestAt.getTime()) {
      existing.latestAt = wish.createdAt;
      existing.personName = wish.personName;
    }
  }

  return Array.from(grouped.values()).sort((a, b) =>
    a.personName.localeCompare(b.personName, 'es', { sensitivity: 'base' }),
  );
}

export function filterAndSortWishes(
  wishes: Wish[],
  opts: {
    personKey: string | null;
    query: string;
    category: string;
    sort: WishSortOption;
  },
): Wish[] {
  const normalizedQuery = opts.query.trim().toLowerCase();

  const filtered = wishes.filter((wish) => {
    if (opts.personKey && wish.personKey !== opts.personKey) {
      return false;
    }
    if (opts.category && opts.category !== 'all' && wish.category !== opts.category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = `${wish.title} ${wish.personName} ${wish.description} ${wish.category}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sort === 'person') {
      const byPerson = a.personName.localeCompare(b.personName, 'es', { sensitivity: 'base' });
      if (byPerson !== 0) return byPerson;
      return b.createdAt.getTime() - a.createdAt.getTime();
    }
    if (opts.sort === 'title') {
      const byTitle = a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
      if (byTitle !== 0) return byTitle;
      return b.createdAt.getTime() - a.createdAt.getTime();
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}
