import { config } from '@/config/env';
import { fetchWithAuth } from '@/lib/fetchWithAuth';
import { Role, ModulesCatalog } from '@/types/user.types';

export class RolesService {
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
    // Handle 204 No Content for DELETE
    if (res.status === 204) {
      return {} as T;
    }
    return res.json();
  }

  static async getRoles(): Promise<Role[]> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles`);
    return this.handleResponse(res);
  }

  static async getModulesCatalog(): Promise<ModulesCatalog> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles/modules`);
    const data: any = await this.handleResponse(res);
    // El backend envuelve la respuesta como { data: {...} }
    return (data?.data ?? data) as ModulesCatalog;
  }

  static async getRole(id: string): Promise<Role> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles/${id}`);
    return this.handleResponse(res);
  }

  static async createRole(data: Partial<Role>): Promise<Role> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse(res);
  }

  static async updateRole(id: string, data: Partial<Role>): Promise<Role> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return this.handleResponse(res);
  }

  static async deleteRole(id: string): Promise<void> {
    const res = await fetchWithAuth(`${config.apiUrl}/roles/${id}`, {
      method: 'DELETE',
    });
    await this.handleResponse(res);
  }
}
