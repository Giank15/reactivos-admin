'use client';

import { useCallback } from 'react';
import { useAuthStore } from '@/store/auth.store';

type Action = 'create' | 'read' | 'update' | 'delete' | string;
type Resource = 'users' | 'content' | 'settings' | 'analytics' | 'reports' | 'roles' | 'clients' | 'websites' | 'subscriptions' | 'qrcodes' | string;

export function usePermissions() {
    const user = useAuthStore((s) => s.user);

    const can = useCallback(
        (action: Action, resource: Resource): boolean => {
            if (!user || !user.role) return false;

            // ADMIN es super-usuario (espejo del backend hasPermission()).
            if (user.role === 'ADMIN') return true;

            // roleDetail viaja en la respuesta de /auth/* — ver AuthUser.
            const permissions = user.roleDetail?.permissions ?? [];
            const modulePerms = permissions.find((p) => p.resource === resource);
            if (!modulePerms) return false;

            return modulePerms.actions.includes(action);
        },
        [user],
    );

    const hasRole = useCallback(
        (...roleNames: string[]): boolean => {
            if (!user || !user.role) return false;
            return roleNames.includes(user.role);
        },
        [user],
    );

    return {
        can,
        hasRole,
        role: user?.role ?? null,
    };
}