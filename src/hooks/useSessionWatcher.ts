'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { useUiStore } from '@/store/ui.store';
import { APP_CONSTANTS } from '@/config/constants';

export function useSessionWatcher() {
    const { isAuthenticated } = useAuth();
    const { setSessionPromptOpen, sessionPromptOpen } = useUiStore();
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        // If not authenticated, or prompt is already open, do nothing
        if (!isAuthenticated || sessionPromptOpen) {
            if (timerRef.current) clearTimeout(timerRef.current);
            return;
        }

        // Start a countdown to show the modal
        timerRef.current = setTimeout(() => {
            setSessionPromptOpen(true);
        }, APP_CONSTANTS.AUTH.SESSION_PROMPT_TIMEOUT_MS);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isAuthenticated, sessionPromptOpen, setSessionPromptOpen]);
}
