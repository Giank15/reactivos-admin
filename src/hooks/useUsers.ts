'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UsersService } from '@/services/users.service';
import { User, CreateUserDto, UpdateUserDto } from '@/types/user.types';
import { APP_CONSTANTS } from '@/config/constants';

interface UseUsersReturn {
    users: User[];
    loading: boolean;
    error: string | null;
    total: number;
    totalPages: number;
    page: number;
    setPage: (page: number) => void;
    search: string;
    setSearch: (search: string) => void;
    roleFilter: string;
    setRoleFilter: (role: string) => void;
    statusFilter: string;
    setStatusFilter: (status: string) => void;
    dateFromFilter: string;
    setDateFromFilter: (date: string) => void;
    dateToFilter: string;
    setDateToFilter: (date: string) => void;
    refresh: () => Promise<void>;
}

export function useUsers(): UseUsersReturn {
    // Local filter state
    const [page, setPage] = useState<number>(1);
    const [search, setSearch] = useState<string>('');
    const [roleFilter, setRoleFilter] = useState<string>('ALL');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [dateFromFilter, setDateFromFilter] = useState<string>('');
    const [dateToFilter, setDateToFilter] = useState<string>('');
    const limit = APP_CONSTANTS.UI.DEFAULT_PAGINATION_LIMIT;

    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['users', { page, limit, search, roleFilter, statusFilter, dateFromFilter, dateToFilter }],
        queryFn: async () => {
            const params: any = { page, limit };
            if (search.trim()) params.search = search.trim();
            if (roleFilter !== 'ALL') params.role = roleFilter;
            if (statusFilter !== 'ALL') params.status = statusFilter;
            if (dateFromFilter) params.dateFrom = dateFromFilter;
            if (dateToFilter) params.dateTo = dateToFilter;

            return await UsersService.getUsers(params);
        },
        placeholderData: (prev) => prev,
    });

    return useMemo(() => ({
        users: data?.data || [],
        loading: isLoading,
        error: error ? error.message : null,
        total: data?.meta?.total || 0,
        totalPages: data?.meta?.totalPages || 1,
        page,
        setPage,
        search,
        setSearch,
        roleFilter,
        setRoleFilter,
        statusFilter,
        setStatusFilter,
        dateFromFilter,
        setDateFromFilter,
        dateToFilter,
        setDateToFilter,
        refresh: async () => { await refetch(); },
    }), [data, isLoading, error, page, search, roleFilter, statusFilter, dateFromFilter, dateToFilter, refetch]);
}

// Custom Mutation Hooks for CRUD Operations
export function useCreateUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateUserDto) => UsersService.createUser(data),
        onSuccess: () => {
            // Instantly tell React Query to refetch the users list so the new user appears
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useUpdateUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateUserDto }) => UsersService.updateUser(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useDeleteUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => UsersService.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}
