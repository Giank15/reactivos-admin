'use client';

import { useCookieStore, CookiePreferences } from '@/store/cookie.store';

export function useCookieConsent() {
    // Suscripciones granulares: las acciones del store son estables entre renders,
    // así que los consumidores no se re-renderizan por cambios de otras propiedades.
    const savePreferences = useCookieStore((s) => s.savePreferences);
    const acceptAll = useCookieStore((s) => s.acceptAll);
    const rejectAll = useCookieStore((s) => s.rejectAll);
    const consentGiven = useCookieStore((s) => s.consentGiven);
    const showBanner = useCookieStore((s) => s.showBanner);
    const showCustomize = useCookieStore((s) => s.showCustomize);
    const preferences = useCookieStore((s) => s.preferences);
    const setShowBanner = useCookieStore((s) => s.setShowBanner);
    const setShowCustomize = useCookieStore((s) => s.setShowCustomize);

    return {
        consentGiven,
        showBanner,
        showCustomize,
        preferences,
        savePreferences,
        acceptAll,
        rejectAll,
        setShowBanner,
        setShowCustomize,
    };
}