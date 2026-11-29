import { config } from '@/config/env';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import {
  GalleryLabelItem,
  CreateGalleryLabelDto,
  UpdateGalleryLabelDto,
} from '@/types/gallery.types';
import { PaginatedResponse } from '@/types/api.types';

export interface GetGalleryLabelsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export class GalleryLabelsApiService {
  private static async handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
      let errorMessage: any = `HTTP Error ${res.status}`;
      try {
        const errorData = await res.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        // Ignore
      }
      throw new Error(
        Array.isArray(errorMessage) ? errorMessage.join(', ') : errorMessage,
      );
    }
    return res.json();
  }

  static async getGalleryLabels(
    params: GetGalleryLabelsParams = {},
  ): Promise<PaginatedResponse<GalleryLabelItem>> {
    const q = new URLSearchParams();
    if (params.page) q.append('page', String(params.page));
    if (params.limit) q.append('limit', String(params.limit));
    if (params.search) q.append('search', params.search);
    const qs = q.toString();
    const res = await fetchWithAuth(
      `${config.apiUrl}/gallery-labels${qs ? `?${qs}` : ''}`,
    );
    return this.handleResponse<PaginatedResponse<GalleryLabelItem>>(res);
  }

  static async getGalleryLabelsPublic(): Promise<GalleryLabelItem[]> {
    const res = await fetch(`${config.apiUrl}/gallery-labels/public`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    return this.handleResponse<GalleryLabelItem[]>(res);
  }

  static async getById(id: string): Promise<{ data: GalleryLabelItem }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery-labels/${id}`);
    return this.handleResponse<{ data: GalleryLabelItem }>(res);
  }

  static async create(
    data: CreateGalleryLabelDto,
  ): Promise<{ data: GalleryLabelItem }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery-labels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse<{ data: GalleryLabelItem }>(res);
  }

  static async update(
    id: string,
    data: UpdateGalleryLabelDto,
  ): Promise<{ data: GalleryLabelItem }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery-labels/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse<{ data: GalleryLabelItem }>(res);
  }

  static async remove(id: string): Promise<{ message: string }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery-labels/${id}`, {
      method: 'DELETE',
    });
    return this.handleResponse<{ message: string }>(res);
  }
}

export const GalleryLabelsService = GalleryLabelsApiService;
