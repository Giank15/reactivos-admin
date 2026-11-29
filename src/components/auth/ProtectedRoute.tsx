'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ForcePasswordChangeModal } from './ForcePasswordChangeModal';

export function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.replace('/login');
        }
    }, [isLoading, isAuthenticated, router]);

    if (isLoading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-primary)' }}>
                <div className="waveLoader">
                    <div className="waveBar"></div>
                    <div className="waveBar"></div>
                    <div className="waveBar"></div>
                    <div className="waveBar"></div>
                    <div className="waveBar"></div>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null; // Will redirect
    }

    // Capture the user before they access the panel
    if (user?.requiresPasswordChange) {
        return (
            <>
                <ForcePasswordChangeModal />
                {children} {/* Render children beneath modal, but modal is full screen with large z-index */}
            </>
        )
    }

    return <>{children}</>;
}
