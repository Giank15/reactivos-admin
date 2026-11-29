import { config } from '@/config/env';
import {
    Partner,
    CreatePartnerDto,
    UpdatePartnerDto,
} from '@/types/partner.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetPartnersParams {
    page?: number;
    limit?: number;
    search?: string;
}

export class PartnersApiService {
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

    static async getPartners(
        params: GetPartnersParams = {},
    ): Promise<PaginatedResponse<Partner>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/partners${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Partner>>(res);
    }

    static async getById(id: string): Promise<{ data: Partner }> {
        const res = await fetchWithAuth(`${config.apiUrl}/partners/${id}`);
        return this.handleResponse<{ data: Partner }>(res);
    }

    static async create(
        data: CreatePartnerDto,
    ): Promise<{ data: Partner }> {
        const res = await fetchWithAuth(`${config.apiUrl}/partners`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Partner }>(res);
    }

    static async update(
        id: string,
        data: UpdatePartnerDto,
    ): Promise<{ data: Partner }> {
        const res = await fetchWithAuth(`${config.apiUrl}/partners/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Partner }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/partners/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const PartnersService = PartnersApiService;