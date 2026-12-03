'use client';

import { useCallback, useMemo } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Permission } from '@/types/user.types';

type Action = 'create' | 'read' | 'update' | 'delete' | string;
type Resource = 'users' | 'content' | 'settings' | 'analytics' | 'reports' | 'roles' | 'clients' | 'websites' | 'subscriptions' | 'qrcodes' | 'buildings' | 'shelves' | 'reagents' | string;

export function usePermissions() {
    const user = useAuthStore((s) => s.user);

    // Extraer el nombre del rol de forma segura (soporta string y objeto)
    const roleName = useMemo(() => {
        if (!user?.role) return null;
        return typeof user.role === 'string'
            ? user.role
            : (user.role as any).name || null;
    }, [user]);

    // Extraer los permisos tipados para evitar el error implícito de 'any'
    const permissions = useMemo<Permission[]>(() => {
        if (!user) return [];

        // Formato nuevo
        if (user.roleDetail?.permissions) {
            return user.roleDetail.permissions;
        }

        // Formato viejo/fallback
        if (typeof user.role === 'object' && user.role !== null) {
            return ((user.role as any).permissions as Permission[]) ?? [];
        }

        return [];
    }, [user]);

    const can = useCallback(
        (action: Action, resource: Resource): boolean => {
            if (!roleName) return false;

            // ADMIN es super-usuario
            if (roleName === 'ADMIN') return true;

            // Ahora 'p' se infiere como Permission automáticamente
            const modulePerms = permissions.find((p) => p.resource === resource);
            if (!modulePerms) return false;

            return modulePerms.actions.includes(action);
        },
        [roleName, permissions],
    );

    const hasRole = useCallback(
        (...roleNames: string[]): boolean => {
            if (!roleName) return false;
            return roleNames.includes(roleName);
        },
        [roleName],
    );

    return {
        can,
        hasRole,
        role: roleName,
    };
}