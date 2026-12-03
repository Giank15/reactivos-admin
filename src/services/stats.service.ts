import { config } from '@/config/env';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface DashboardStats {
  gallery: number;
  buildings: number;
  managers: number;
  reagents: number;
  shelves: number;
  tools: number;
}

export class StatsApiService {
  /** Lee `meta.total` de un endpoint admin paginado. */
  private static async total(path: string): Promise<number> {
    try {
      const res = await fetchWithAuth(`${config.apiUrl}${path}?limit=1`);
      if (!res.ok) return 0;
      const json = await res.json();
      return json?.meta?.total ?? 0;
    } catch {
      return 0;
    }
  }

  static async getStats(): Promise<DashboardStats> {
    const [gallery, buildings, managers, reagents, shelves, tools] = await Promise.all([
      this.total('/gallery'),
      this.total('/buildings'),
      this.total('/managers'),
      this.total('/reagents'),
      this.total('/shelves'),
      this.total('/tools'),
    ]);
    return { gallery, buildings, managers, reagents, shelves, tools, };
  }
}

export const StatsService = StatsApiService;
