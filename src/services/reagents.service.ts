import { config } from '@/config/env';
import {
    Reagent,
    CreateReagentDto,
    UpdateReagentDto,
} from '@/types/reagent.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetReagentsParams {
    page?: number;
    limit?: number;
    search?: string;
    classification?: string;
}

export class ReagentsApiService {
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

    static async getReagents(
        params: GetReagentsParams = {},
    ): Promise<PaginatedResponse<Reagent>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        if (params.classification) q.append('classification', params.classification);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/reagents${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Reagent>>(res);
    }

    static async getById(id: string): Promise<{ data: Reagent }> {
        const res = await fetchWithAuth(`${config.apiUrl}/reagents/${id}`);
        return this.handleResponse<{ data: Reagent }>(res);
    }

    static async create(
        data: CreateReagentDto,
    ): Promise<{ data: Reagent }> {
        const res = await fetchWithAuth(`${config.apiUrl}/reagents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Reagent }>(res);
    }

    static async update(
        id: string,
        data: UpdateReagentDto,
    ): Promise<{ data: Reagent }> {
        const res = await fetchWithAuth(`${config.apiUrl}/reagents/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Reagent }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/reagents/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const ReagentsService = ReagentsApiService;