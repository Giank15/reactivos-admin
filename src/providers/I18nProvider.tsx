'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Locale, defaultLocale, t as translate } from '@/lib/i18n';

function getInitialLocale(): Locale {
    if (typeof window === 'undefined') return defaultLocale;
    const saved = localStorage.getItem('locale') as Locale | null;
    if (saved && (saved === 'es' || saved === 'en')) return saved;
    return defaultLocale;
}

interface I18nContextValue {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (path: string, options?: { defaultValue?: string }) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

    const setLocale = useCallback((newLocale: Locale) => {
        setLocaleState(newLocale);
        localStorage.setItem('locale', newLocale);
        document.documentElement.lang = newLocale;
    }, []);

    const t = useCallback((path: string, options?: { defaultValue?: string }) => {
        const translated = translate(locale, path);
        return translated === path && options?.defaultValue ? options.defaultValue : translated;
    }, [locale]);

    return (
        <I18nContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const ctx = useContext(I18nContext);
    if (!ctx) throw new Error('useI18n must be used within I18nProvider');
    return ctx;
}
