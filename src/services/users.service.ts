import { config } from '@/config/env';
import { User } from '@/types/user.types'; // 👈 Quitamos UserRole
import { PaginatedResponse } from '@/types/api.types';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface GetUsersParams {
    page?: number;
    limit?: number;
    search?: string;
    role?: string | 'ALL'; // 👈 Cambiado a string
    status?: string | 'ALL';
    dateFrom?: string;
    dateTo?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export class UsersApiService {
    private static async handleResponse<T>(res: Response): Promise<T> {
        if (!res.ok) {
            let errorMessage = `HTTP Error ${res.status}`;
            try {
                const errorData = await res.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch {
                // Ignore
            }
            throw new Error(errorMessage);
        }
        return res.json();
    }

    static async getUsers(params: GetUsersParams = {}): Promise<PaginatedResponse<User>> {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.search) queryParams.append('search', params.search);
        if (params.role && params.role !== 'ALL') queryParams.append('role', params.role);
        if (params.status && params.status !== 'ALL') queryParams.append('status', params.status);
        if (params.dateFrom) queryParams.append('dateFrom', params.dateFrom);
        if (params.dateTo) queryParams.append('dateTo', params.dateTo);
        if (params.sortBy) queryParams.append('sortBy', params.sortBy);
        if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

        const queryString = queryParams.toString();
        const url = `${config.apiUrl}/users${queryString ? `?${queryString}` : ''}`;
        const res = await fetchWithAuth(url);
        return this.handleResponse<PaginatedResponse<User>>(res);
    }

    static async getUserById(id: string): Promise<{ data: User }> {
        const res = await fetchWithAuth(`${config.apiUrl}/users/${id}`);
        return this.handleResponse<{ data: User }>(res);
    }

    static async createUser(data: import('@/types/user.types').CreateUserDto): Promise<{ data: User }> {
        const res = await fetchWithAuth(`${config.apiUrl}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: User }>(res);
    }

    static async updateUser(id: string, data: import('@/types/user.types').UpdateUserDto): Promise<{ data: User }> {
        const res = await fetchWithAuth(`${config.apiUrl}/users/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return this.handleResponse<{ data: User }>(res);
    }

    static async deleteUser(id: string): Promise<{ message: string }> {
        const res = await fetchWithAuth(`${config.apiUrl}/users/${id}`, {
            method: 'DELETE',
        });
        return this.handleResponse<{ message: string }>(res);
    }
}

export const UsersService = UsersApiService;