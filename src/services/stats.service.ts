import { config } from '@/config/env';
import { fetchWithAuth } from '@/lib/fetchWithAuth';

export interface DashboardStats {
  gallery: number;
  labs: number;
  managers: number;
  reagents: number;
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
    const [gallery, labs, managers, reagents, tools] = await Promise.all([
      this.total('/gallery'),
      this.total('/labs'),
      this.total('/managers'),
      this.total('/reagents'),
      this.total('/tools'),
    ]);
    return { gallery, labs, managers, reagents, tools, };
  }
}

export const StatsService = StatsApiService;
