'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GalleryService } from '@/services/gallery.service';
import { CreateGalleryDto, UpdateGalleryDto } from '@/types/gallery.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useGallery(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['gallery', { page, limit, search }],
    queryFn: async () => {
      const params: any = { page, limit };
      if (search.trim()) params.search = search.trim();
      return GalleryService.getGallery(params);
    },
    placeholderData: (prev) => prev,
  });

  return useMemo(
    () => ({
      items: data?.data || [],
      loading: isLoading,
      error: error ? (error as Error).message : null,
      total: data?.meta?.total || 0,
      totalPages: data?.meta?.totalPages || 1,
      page,
      setPage,
      search,
      setSearch,
      refresh: async () => {
        await refetch();
      },
    }),
    [data, isLoading, error, page, search, refetch],
  );
}

export function useCreateGalleryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateGalleryDto) => GalleryService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }),
  });
}

export function useUpdateGalleryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGalleryDto }) =>
      GalleryService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }),
  });
}

export function useDeleteGalleryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => GalleryService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery'] }),
  });
}