import { config } from '@/config/env';
import {
    Building,
    CreateBuildingDto,
    UpdateBuildingDto,
} from '@/types/building.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetBuildingsParams {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
}

export class BuildingsApiService {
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

    static async getBuildings(
        params: GetBuildingsParams = {},
    ): Promise<PaginatedResponse<Building>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        if (params.type) q.append('type', params.type);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/buildings${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Building>>(res);
    }

    static async getById(id: string): Promise<{ data: Building }> {
        const res = await fetchWithAuth(`${config.apiUrl}/buildings/${id}`);
        return this.handleResponse<{ data: Building }>(res);
    }

    static async create(
        data: CreateBuildingDto,
    ): Promise<{ data: Building }> {
        const res = await fetchWithAuth(`${config.apiUrl}/buildings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Building }>(res);
    }

    static async update(
        id: string,
        data: UpdateBuildingDto,
    ): Promise<{ data: Building }> {
        const res = await fetchWithAuth(`${config.apiUrl}/buildings/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Building }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/buildings/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const BuildingsService = BuildingsApiService;