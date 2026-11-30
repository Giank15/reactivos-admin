import { config } from '@/config/env';
import {
    Manager,
    CreateManagerDto,
    UpdateManagerDto,
} from '@/types/manager.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetManagersParams {
    page?: number;
    limit?: number;
    search?: string;
}

export class ManagersApiService {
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

    static async getManagers(
        params: GetManagersParams = {},
    ): Promise<PaginatedResponse<Manager>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/managers${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Manager>>(res);
    }

    static async getById(id: string): Promise<{ data: Manager }> {
        const res = await fetchWithAuth(`${config.apiUrl}/managers/${id}`);
        return this.handleResponse<{ data: Manager }>(res);
    }

    static async create(
        data: CreateManagerDto,
    ): Promise<{ data: Manager }> {
        const res = await fetchWithAuth(`${config.apiUrl}/managers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Manager }>(res);
    }

    static async update(
        id: string,
        data: UpdateManagerDto,
    ): Promise<{ data: Manager }> {
        const res = await fetchWithAuth(`${config.apiUrl}/managers/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Manager }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/managers/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const ManagersService = ManagersApiService;