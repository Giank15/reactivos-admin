'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ToolsService } from '@/services/tools.service';
import { CreateToolDto, UpdateToolDto } from '@/types/tool.types';
import { APP_CONSTANTS } from '@/config/constants';

export function useTools(limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT) {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [material, setMaterial] = useState('');

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['tools', { page, limit, search, type, material }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (type.trim()) params.type = type.trim();
            if (material.trim()) params.material = material.trim();
            return ToolsService.getTools(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(
        () => ({
            tools: data?.data || [],
            toolLoading: isLoading,
            error: error ? (error as Error).message : null,
            total: data?.meta?.total || 0,
            totalPages: data?.meta?.totalPages || 1,
            page,
            setPage,
            search,
            setSearch,
            type,
            setType,
            material,
            setMaterial,
            refresh: async () => {
                await refetch();
            },
        }),
        [data, isLoading, error, page, search, type, material, refetch],
    );
}

export function useTool(id: string) {
    return useQuery({
        queryKey: ['tool', id],
        queryFn: () => ToolsService.getById(id),
        enabled: !!id,
    });
}

export function useCreateTool() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateToolDto) => ToolsService.create(data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['tools'] }),
    });
}

export function useUpdateTool() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateToolDto }) =>
            ToolsService.update(id, data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['tools'] }),
    });
}

export function useDeleteTool() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ToolsService.remove(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['tools'] }),
    });
}