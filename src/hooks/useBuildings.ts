'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BuildingsService } from '@/services/buildings.service';
import { CreateBuildingDto, UpdateBuildingDto } from '@/types/building.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useBuildings(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['buildings', { page, limit, search, type }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (type.trim()) params.type = type.trim();
            return BuildingsService.getBuildings(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(
        () => ({
            buildings: data?.data || [],
            buildingLoading: isLoading,
            error: error ? (error as Error).message : null,
            total: data?.meta?.total || 0,
            totalPages: data?.meta?.totalPages || 1,
            page,
            setPage,
            search,
            setSearch,
            type,
            setType,
            refresh: async () => {
                await refetch();
            },
        }),
        [data, isLoading, error, page, search, type, refetch],
    );
}

export function useBuilding(id: string) {
    return useQuery({
        queryKey: ['building', id],
        queryFn: () => BuildingsService.getById(id),
        enabled: !!id,
    });
}

export function useCreateBuilding() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateBuildingDto) => BuildingsService.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['buildings'] }),
    });
}

export function useUpdateBuilding() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateBuildingDto }) =>
            BuildingsService.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['buildings'] }),
    });
}

export function useDeleteBuilding() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => BuildingsService.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['buildings'] }),
    });
}