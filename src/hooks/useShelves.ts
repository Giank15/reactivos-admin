'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShelvesService } from '@/services/shelves.service';
import { CreateShelfDto, UpdateShelfDto } from '@/types/shelf.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useShelves(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [buildingId, setBuildingId] = useState('');

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['shelves', { page, limit, search, buildingId }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (buildingId.trim()) params.buildingId = buildingId.trim();
            return ShelvesService.getShelfs(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(
        () => ({
            shelves: data?.data || [],
            shelfLoading: isLoading,
            error: error ? (error as Error).message : null,
            total: data?.meta?.total || 0,
            totalPages: data?.meta?.totalPages || 1,
            page,
            setPage,
            search,
            setSearch,
            buildingId,
            setBuildingId,
            refresh: async () => {
                await refetch();
            },
        }),
        [data, isLoading, error, page, search, buildingId, refetch],
    );
}

// En el mismo archivo useShelves.ts, o en uno nuevo si preferís
export function useShelvesByBuilding(buildingId: string, limit = 200) {
    return useQuery({
        queryKey: ['shelves', { buildingId, limit }],
        queryFn: async () => {
            const params: any = { page: 1, limit, buildingId };
            const res = await ShelvesService.getShelfs(params);
            return res?.data ?? [];
        },
        enabled: !!buildingId,        // no dispara con '' 
        staleTime: 5 * 60 * 1000,     // 5 min: catálogo cambia poco
    });
}

export function useShelf(id: string) {
    return useQuery({
        queryKey: ['shelves', id],
        queryFn: () => ShelvesService.getById(id),
        enabled: !!id,
    });
}

export function useCreateShelf() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateShelfDto) => ShelvesService.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['shelves'] }),
    });
}

export function useUpdateShelf() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateShelfDto }) =>
            ShelvesService.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['shelves'] }),
    });
}

export function useDeleteShelf() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ShelvesService.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['shelves'] }),
    });
}