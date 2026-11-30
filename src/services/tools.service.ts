import { config } from '@/config/env';
import {
    Tool,
    CreateToolDto,
    UpdateToolDto,
} from '@/types/tool.types';
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetToolsParams {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    material?: string;
}

export class ToolsApiService {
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

    static async getTools(
        params: GetToolsParams = {},
    ): Promise<PaginatedResponse<Tool>> {
        const q = new URLSearchParams();
        if (params.page) q.append('page', String(params.page));
        if (params.limit) q.append('limit', String(params.limit));
        if (params.search) q.append('search', params.search);
        if (params.type) q.append('type', params.type);
        if (params.material) q.append('material', params.material);
        const qs = q.toString();
        const res = await fetchWithAuth(
            `${config.apiUrl}/tools${qs ? `?${qs}` : ''}`,
        );
        return this.handleResponse<PaginatedResponse<Tool>>(res);
    }

    static async getById(id: string): Promise<{ data: Tool }> {
        const res = await fetchWithAuth(`${config.apiUrl}/tools/${id}`);
        return this.handleResponse<{ data: Tool }>(res);
    }

    static async create(
        data: CreateToolDto,
    ): Promise<{ data: Tool }> {
        const res = await fetchWithAuth(`${config.apiUrl}/tools`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Tool }>(res);
    }

    static async update(
        id: string,
        data: UpdateToolDto,
    ): Promise<{ data: Tool }> {
        const res = await fetchWithAuth(`${config.apiUrl}/tools/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: Tool }>(res);
    }

    static async remove(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/tools/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const ToolsService = ToolsApiService;