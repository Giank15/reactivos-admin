'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { APP_CONSTANTS } from '@/config/constants';
import { GalleryLabelsService } from '@/services/gallery-labels.service';
import {
  CreateGalleryLabelDto,
  UpdateGalleryLabelDto,
} from '@/types/gallery.types';

export function useGalleryLabels(
  limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT,
) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['gallery-labels', { page, limit, search }],
    queryFn: async () => {
      const params: any = { page, limit };
      if (search.trim()) params.search = search.trim();
      return GalleryLabelsService.getGalleryLabels(params);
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

export function useCreateGalleryLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateGalleryLabelDto) =>
      GalleryLabelsService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery-labels'] }),
  });
}

export function useUpdateGalleryLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGalleryLabelDto }) =>
      GalleryLabelsService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery-labels'] }),
  });
}

export function useDeleteGalleryLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => GalleryLabelsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['gallery-labels'] }),
  });
}
