'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ManagersService } from '@/services/managers.service';
import { CreateManagerDto, UpdateManagerDto } from '@/types/manager.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useManagers(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['managers', { page, limit, search }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            return ManagersService.getManagers(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(
        () => ({
            managers: data?.data || [],
            managerLoading: isLoading,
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

export function useManager(id: string) {
    return useQuery({
        queryKey: ['manager', id],
        queryFn: () => ManagersService.getById(id),
        enabled: !!id,
    });
}

export function useCreateManager() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateManagerDto) => ManagersService.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['managers'] }),
    });
}

export function useUpdateManager() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateManagerDto }) =>
            ManagersService.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['managers'] }),
    });
}

export function useDeleteManager() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ManagersService.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['managers'] }),
    });
}