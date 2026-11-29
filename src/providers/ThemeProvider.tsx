'use client';

import { createContext, useContext, useEffect, useCallback, ReactNode } from 'react';
import { useThemeStore, Theme } from '@/store/theme.store';

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: 'light' | 'dark';
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const { theme, resolvedTheme, setTheme, setResolvedTheme } = useThemeStore();

    const resolveTheme = useCallback((th: Theme): 'light' | 'dark' => {
        if (th === 'system') {
            if (typeof window !== 'undefined') {
                return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            }
            return 'light';
        }
        return th;
    }, []);

    const applyTheme = useCallback((resolved: 'light' | 'dark') => {
        document.documentElement.setAttribute('data-theme', resolved);
        setResolvedTheme(resolved);
    }, [setResolvedTheme]);

    const handleSetTheme = useCallback((newTheme: Theme) => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        applyTheme(resolveTheme(newTheme));
    }, [setTheme, applyTheme, resolveTheme]);

    const toggleTheme = useCallback(() => {
        const next = resolvedTheme === 'light' ? 'dark' : 'light';
        handleSetTheme(next);
    }, [resolvedTheme, handleSetTheme]);

    useEffect(() => {
        const saved = localStorage.getItem('theme') as Theme | null;
        const initial = saved || 'system';
        setTheme(initial);
        applyTheme(resolveTheme(initial));

        if (initial === 'system') {
            const mq = window.matchMedia('(prefers-color-scheme: dark)');
            const handler = (e: MediaQueryListEvent) => {
                applyTheme(e.matches ? 'dark' : 'light');
            };
            mq.addEventListener('change', handler);
            return () => mq.removeEventListener('change', handler);
        }
    }, [setTheme, applyTheme, resolveTheme]);

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme: handleSetTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useThemeContext() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useThemeContext must be used within ThemeProvider');
    return ctx;
}
