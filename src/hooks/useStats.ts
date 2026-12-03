'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardStats, StatsService } from '@/services/stats.service';

const EMPTY: DashboardStats = {
  gallery: 0,
  buildings: 0,
  managers: 0,
  reagents: 0,
  shelves: 0,
  tools: 0,
};

export function useStats() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => StatsService.getStats(),
    refetchInterval: 60000,
  });

  return {
    stats: data ?? EMPTY,
    loading: isLoading,
    error: error ? (error as Error).message : null,
    refresh: refetch,
  };
}
