import { config } from '@/config/env';
import { Gallery, CreateGalleryDto, UpdateGalleryDto } from '@/types/gallery.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetGalleryParams {
  page?: number;
  limit?: number;
  search?: string;
}

export class GalleryApiService {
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

  static async getGallery(
    params: GetGalleryParams = {},
  ): Promise<PaginatedResponse<Gallery>> {
    const q = new URLSearchParams();
    if (params.page) q.append('page', String(params.page));
    if (params.limit) q.append('limit', String(params.limit));
    if (params.search) q.append('search', params.search);
    const qs = q.toString();
    const res = await fetchWithAuth(
      `${config.apiUrl}/gallery${qs ? `?${qs}` : ''}`,
    );
    return this.handleResponse<PaginatedResponse<Gallery>>(res);
  }

  static async getById(id: string): Promise<{ data: Gallery }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery/${id}`);
    return this.handleResponse<{ data: Gallery }>(res);
  }

  static async create(data: CreateGalleryDto): Promise<{ data: Gallery }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse<{ data: Gallery }>(res);
  }

  static async update(
    id: string,
    data: UpdateGalleryDto,
  ): Promise<{ data: Gallery }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse<{ data: Gallery }>(res);
  }

  static async remove(id: string): Promise<{ message: string }> {
    const res = await fetchWithAuth(`${config.apiUrl}/gallery/${id}`, {
      method: 'DELETE',
    });
    return this.handleResponse<{ message: string }>(res);
  }
}

export const GalleryService = GalleryApiService;