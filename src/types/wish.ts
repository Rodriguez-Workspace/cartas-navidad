export interface Wish {
  id: string;
  personName: string;
  personKey: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
  imageStoragePath: string | null;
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
}

export interface PersonSummary {
  personKey: string;
  personName: string;
  count: number;
  latestAt: Date;
}
