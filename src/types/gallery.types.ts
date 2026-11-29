export type GalleryLabel = string;

export interface Gallery {
  _id: string;
  slug: string;
  name: string;
  description: string;
  label: GalleryLabel;
  image: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateGalleryDto {
  slug?: string;
  name: string;
  description?: string;
  label: GalleryLabel;
  image: string;
}

export type UpdateGalleryDto = Partial<CreateGalleryDto>;

export interface GalleryLabelItem {
  _id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  order: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateGalleryLabelDto {
  slug?: string;
  name: string;
  description?: string;
  color?: string;
  order?: number;
}

export type UpdateGalleryLabelDto = Partial<CreateGalleryLabelDto>;
