import { config } from '@/config/env';
import {
    Shelf,
    CreateShelfDto,
    UpdateShelfDto,
} from '@/types/shelf.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetShelvesParams {
    page?: number;
    limit?: number;
    search?: string;
    buildingId?: string;
}

export class ShelvesApiService {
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

    static async getShelfs(
        params: GetShelvesParams = {},
    ): Promise<PaginatedResponse<Shelf>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        if (params.buildingId) q.append('buildingId', params.buildingId);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/shelves${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Shelf>>(res);
    }

    static async getById(id: string): Promise<{ data: Shelf }> {
        const res = await fetchWithAuth(`${config.apiUrl}/shelves/${id}`);
        return this.handleResponse<{ data: Shelf }>(res);
    }

    static async create(
        data: CreateShelfDto,
    ): Promise<{ data: Shelf }> {
        const res = await fetchWithAuth(`${config.apiUrl}/shelves`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Shelf }>(res);
    }

    static async update(
        id: string,
        data: UpdateShelfDto,
    ): Promise<{ data: Shelf }> {
        const res = await fetchWithAuth(`${config.apiUrl}/shelves/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Shelf }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/shelves/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const ShelvesService = ShelvesApiService;