export const WISH_CATEGORIES = [
  'Tecnología',
  'Ropa',
  'Libros',
  'Juguetes',
  'Hogar',
  'Experiencias',
  'Otros',
] as const;

export type WishCategory = (typeof WISH_CATEGORIES)[number];

export type WishSortOption = 'newest' | 'person' | 'title';

export interface Wish {
  id: string;
  personName: string;
  personKey: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  imageStoragePath: string | null;
  category: WishCategory;
  createdByUid: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WishFormInput {
  personName: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  category: WishCategory;
}

export interface PersonSummary {
  personKey: string;
  personName: string;
  count: number;
  latestAt: Date;
}
