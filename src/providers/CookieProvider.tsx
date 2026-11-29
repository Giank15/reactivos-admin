'use client';

import { useEffect, useState, ReactNode } from 'react';
import { useCookieStore } from '@/store/cookie.store';

export function CookieProvider({ children }: { children: ReactNode }) {
    const [hydrated, setHydrated] = useState(false);
    const consentGiven = useCookieStore((s) => s.consentGiven);
    const setShowBanner = useCookieStore((s) => s.setShowBanner);

    // Esperar a que persist hidrate antes de decidir si mostrar el banner
    useEffect(() => {
        if (useCookieStore.persist.hasHydrated()) {
            setHydrated(true);
            return;
        }
        const unsub = useCookieStore.persist.onFinishHydration(() => {
            setHydrated(true);
        });
        return unsub;
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        setShowBanner(!consentGiven);
    }, [hydrated, consentGiven, setShowBanner]);

    return <>{children}</>;
}