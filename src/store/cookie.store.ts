import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CookiePreferences {
    necessary: boolean;
    analytics: boolean;
    marketing: boolean;
}

interface CookieState {
    consentGiven: boolean;
    showBanner: boolean;
    showCustomize: boolean;
    preferences: CookiePreferences;
    setConsentGiven: (given: boolean) => void;
    setShowBanner: (show: boolean) => void;
    setShowCustomize: (show: boolean) => void;
    savePreferences: (prefs: CookiePreferences) => void;
    acceptAll: () => void;
    rejectAll: () => void;
}

export const useCookieStore = create<CookieState>()(
    persist(
        (set) => ({
            consentGiven: false,
            showBanner: false,
            showCustomize: false,
            preferences: {
                necessary: true,
                analytics: false,
                marketing: false,
            },
            setConsentGiven: (consentGiven) => set({ consentGiven }),
            setShowBanner: (showBanner) => set({ showBanner }),
            setShowCustomize: (showCustomize) => set({ showCustomize }),
            savePreferences: (preferences) =>
                set({
                    preferences: { ...preferences, necessary: true },
                    consentGiven: true,
                    showBanner: false,
                    showCustomize: false,
                }),
            acceptAll: () =>
                set({
                    consentGiven: true,
                    showBanner: false,
                    showCustomize: false,
                    preferences: { necessary: true, analytics: true, marketing: true },
                }),
            rejectAll: () =>
                set({
                    consentGiven: true,
                    showBanner: false,
                    showCustomize: false,
                    preferences: { necessary: true, analytics: false, marketing: false },
                }),
        }),
        {
            name: 'cookie-consent',
            partialize: (s) => ({
                consentGiven: s.consentGiven,
                preferences: s.preferences,
            }),
        },
    ),
);