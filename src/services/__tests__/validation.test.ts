import { describe, expect, it } from 'vitest';
import type { Wish } from '../../types/wish';
import {
  MAX_IMAGE_SIZE_BYTES,
  derivePeopleSummaries,
  filterAndSortWishes,
  isValidHttpUrl,
  normalizePersonKey,
  validateImageFile,
  validateWishInput,
} from '../../utils/validation';

function makeWish(overrides: Partial<Wish> = {}): Wish {
  return {
    id: 'w1',
    personName: 'Ana',
    personKey: 'ana',
    title: 'Libro de cocina',
    description: 'Edición tapa dura',
    link: 'https://example.com/libro',
    imageUrl: '',
    imageStoragePath: null,
    category: 'Libros',
    createdByUid: 'uid-1',
    createdAt: new Date('2026-12-10T10:00:00Z'),
    updatedAt: new Date('2026-12-10T10:00:00Z'),
    ...overrides,
  };
}

describe('normalizePersonKey', () => {
  it('normalizes extra spaces and casing consistently', () => {
    expect(normalizePersonKey('  Ana   María ')).toBe('ana maría');
    expect(normalizePersonKey('ANA MARÍA')).toBe('ana maría');
  });
});

describe('isValidHttpUrl', () => {
  it('accepts valid http and https URLs', () => {
    expect(isValidHttpUrl('https://amazon.com/product/123')).toBe(true);
    expect(isValidHttpUrl('http://localhost:5000/item')).toBe(true);
  });

  it('rejects dangerous schemes and malformed strings', () => {
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isValidHttpUrl('not a url')).toBe(false);
    expect(isValidHttpUrl('')).toBe(false);
  });
});

describe('validateWishInput', () => {
  it('validates and sanitizes valid inputs', () => {
    const result = validateWishInput({
      personName: '  Carlos   Pérez ',
      title: '  Audífonos inalámbricos  ',
      description: '  Color negro  ',
      link: ' https://tienda.com/audifonos ',
      imageUrl: '',
      category: 'Tecnología',
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.sanitized).toEqual({
      personName: 'Carlos Pérez',
      personKey: 'carlos pérez',
      title: 'Audífonos inalámbricos',
      description: 'Color negro',
      link: 'https://tienda.com/audifonos',
      imageUrl: '',
      category: 'Tecnología',
    });
  });

  it('rejects empty personName, empty title, and unsafe URLs', () => {
    const result = validateWishInput({
      personName: '   ',
      title: '',
      description: 'Notas',
      link: 'javascript:alert(1)',
      imageUrl: 'ftp://example.com/foto.png',
      category: 'Otros',
    });

    expect(result.valid).toBe(false);
    expect(result.errors.personName).toBeDefined();
    expect(result.errors.title).toBeDefined();
    expect(result.errors.link).toBeDefined();
    expect(result.errors.imageUrl).toBeDefined();
  });
});

describe('validateImageFile', () => {
  it('accepts supported image types under 5 MB', () => {
    expect(validateImageFile({ type: 'image/jpeg', size: 1024 * 500 })).toBeNull();
    expect(validateImageFile({ type: 'image/webp', size: 2048 })).toBeNull();
  });

  it('rejects unsupported MIME types and oversized files', () => {
    expect(validateImageFile({ type: 'application/pdf', size: 1024 })).not.toBeNull();
    expect(validateImageFile({ type: 'image/png', size: MAX_IMAGE_SIZE_BYTES + 1 })).not.toBeNull();
    expect(validateImageFile({ type: 'image/png', size: 0 })).not.toBeNull();
  });
});

describe('derivePeopleSummaries & filterAndSortWishes', () => {
  const sampleWishes: Wish[] = [
    makeWish({
      id: '1',
      personName: 'ana',
      personKey: 'ana',
      title: 'Bufanda roja',
      category: 'Ropa',
      createdAt: new Date('2026-12-01T10:00:00Z'),
    }),
    makeWish({
      id: '2',
      personName: 'Ana',
      personKey: 'ana',
      title: 'Novela de misterio',
      category: 'Libros',
      createdAt: new Date('2026-12-02T10:00:00Z'),
    }),
    makeWish({
      id: '3',
      personName: 'Carlos',
      personKey: 'carlos',
      title: 'Teclado mecánico',
      category: 'Tecnología',
      createdAt: new Date('2026-12-03T10:00:00Z'),
    }),
  ];

  it('groups wishes by personKey and preserves most recent display name', () => {
    const people = derivePeopleSummaries(sampleWishes);
    expect(people).toHaveLength(2);
    expect(people[0]).toMatchObject({ personKey: 'ana', personName: 'Ana', count: 2 });
    expect(people[1]).toMatchObject({ personKey: 'carlos', personName: 'Carlos', count: 1 });
  });

  it('filters by personKey, category, and search query', () => {
    const byAna = filterAndSortWishes(sampleWishes, {
      personKey: 'ana',
      query: '',
      category: 'all',
      sort: 'newest',
    });
    expect(byAna.map((w) => w.id)).toEqual(['2', '1']);

    const byQuery = filterAndSortWishes(sampleWishes, {
      personKey: null,
      query: 'mecánico',
      category: 'Tecnología',
      sort: 'newest',
    });
    expect(byQuery.map((w) => w.id)).toEqual(['3']);
  });
});
