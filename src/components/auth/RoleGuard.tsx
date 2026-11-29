'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePermissions } from '@/hooks/usePermissions';
import { ProtectedRoute } from './ProtectedRoute';

interface RoleGuardProps {
    children: ReactNode;
    /** Restringe por nombre de rol (legacy / módulos fuera del catálogo). */
    allowedRoles?: string[];
    /** Restringe por permiso granular. Tiene prioridad sobre allowedRoles. */
    requiredPermission?: { resource: string; action: string };
    redirectTo?: string;
}

export function RoleGuard({
    children,
    allowedRoles,
    requiredPermission,
    redirectTo = '/dashboard',
}: RoleGuardProps) {
    const { hasRole, can, role } = usePermissions();
    const router = useRouter();

    const isAuthorized = requiredPermission
        ? can(requiredPermission.action, requiredPermission.resource)
        : allowedRoles
          ? allowedRoles.some((r) => hasRole(r))
          : true;

    useEffect(() => {
        if (role && !isAuthorized) {
            const reason = requiredPermission
                ? `${requiredPermission.resource}:${requiredPermission.action}`
                : (allowedRoles || []).join(', ');
            console.warn(`Access denied for role: ${role}. Required: ${reason}`);
            router.replace(redirectTo);
        }
    }, [role, isAuthorized, router, allowedRoles, requiredPermission, redirectTo]);

    if (!role) {
        return <ProtectedRoute>{null}</ProtectedRoute>;
    }

    if (!isAuthorized) {
        return null; // Will redirect
    }

    return <>{children}</>;
}
