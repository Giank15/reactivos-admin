'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ReagentsService } from '@/services/reagents.service';
import { CreateReagentDto, UpdateReagentDto } from '@/types/reagent.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useReagents(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [classification, setClassification] = useState('');

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['reagents', { page, limit, search, classification }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (classification.trim()) params.classification = classification.trim();
            return ReagentsService.getReagents(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(
        () => ({
            reagents: data?.data || [],
            reagentLoading: isLoading,
            error: error ? (error as Error).message : null,
            total: data?.meta?.total || 0,
            totalPages: data?.meta?.totalPages || 1,
            page,
            setPage,
            search,
            setSearch,
            classification,
            setClassification,
            refresh: async () => {
                await refetch();
            },
        }),
        [data, isLoading, error, page, search, classification, refetch],
    );
}

export function useReagent(id: string) {
    return useQuery({
        queryKey: ['reagent', id],
        queryFn: () => ReagentsService.getById(id),
        enabled: !!id,
    });
}

export function useCreateReagent() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateReagentDto) => ReagentsService.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['reagents'] }),
    });
}

export function useUpdateReagent() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateReagentDto }) =>
            ReagentsService.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['reagents'] }),
    });
}

export function useDeleteReagent() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ReagentsService.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['reagents'] }),
    });
}