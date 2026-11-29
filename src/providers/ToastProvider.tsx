'use client';

import {
    createContext,
    useContext,
    useState,
    useCallback,
    useRef,
    ReactNode,
} from 'react';
import {
    CheckCircle,
    XCircle,
    Warning,
    Info,
    X,
} from '@phosphor-icons/react';
import styles from '@/styles/Toast.module.css';

/* ═══════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════ */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
    id: string;
    type: ToastType;
    title?: string;
    message: string;
    duration?: number;
    exiting?: boolean;
}

interface ToastContextValue {
    toast: {
        success: (message: string, title?: string, duration?: number) => void;
        error: (message: string, title?: string, duration?: number) => void;
        warning: (message: string, title?: string, duration?: number) => void;
        info: (message: string, title?: string, duration?: number) => void;
    };
}

const ToastContext = createContext<ToastContextValue | null>(null);

/* ═══════════════════════════════════════════════
   Provider
   ═══════════════════════════════════════════════ */
export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

    const removeToast = useCallback((id: string) => {
        // Start exit animation
        setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)),
        );
        // Remove after animation
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
        // Clear timer
        const timer = timersRef.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(id);
        }
    }, []);

    const addToast = useCallback(
        (type: ToastType, message: string, title?: string, duration = 4000) => {
            const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const newToast: ToastItem = { id, type, message, title, duration };

            setToasts((prev) => {
                // Limit to 5 visible toasts
                const limited = prev.length >= 5 ? prev.slice(1) : prev;
                return [...limited, newToast];
            });

            // Auto-dismiss
            const timer = setTimeout(() => removeToast(id), duration);
            timersRef.current.set(id, timer);
        },
        [removeToast],
    );

    const contextValue: ToastContextValue = {
        toast: {
            success: (msg, title, dur) => addToast('success', msg, title, dur),
            error: (msg, title, dur) => addToast('error', msg, title, dur),
            warning: (msg, title, dur) => addToast('warning', msg, title, dur),
            info: (msg, title, dur) => addToast('info', msg, title, dur),
        },
    };

    const typeIcons: Record<ToastType, ReactNode> = {
        success: <CheckCircle size={22} weight="fill" />,
        error: <XCircle size={22} weight="fill" />,
        warning: <Warning size={22} weight="fill" />,
        info: <Info size={22} weight="fill" />,
    };

    const typeStyleMap: Record<ToastType, string> = {
        success: styles.toastSuccess,
        error: styles.toastError,
        warning: styles.toastWarning,
        info: styles.toastInfo,
    };

    return (
        <ToastContext.Provider value={contextValue}>
            {children}

            {/* Toast container */}
            <div className={styles.toastContainer} aria-live="polite">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`${styles.toast} ${typeStyleMap[t.type]} ${t.exiting ? styles.exiting : ''}`}
                        role="alert"
                    >
                        <div className={styles.toastIcon}>{typeIcons[t.type]}</div>
                        <div className={styles.toastBody}>
                            {t.title && <div className={styles.toastTitle}>{t.title}</div>}
                            <div className={styles.toastMessage}>{t.message}</div>
                        </div>
                        <button
                            className={styles.toastClose}
                            onClick={() => removeToast(t.id)}
                            aria-label="Cerrar"
                        >
                            <X size={14} weight="bold" />
                        </button>
                        <div
                            className={styles.toastProgress}
                            style={{ animationDuration: `${t.duration || 4000}ms` }}
                        />
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

/* ═══════════════════════════════════════════════
   Hook
   ═══════════════════════════════════════════════ */
export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast must be used within <ToastProvider>');
    }
    return ctx.toast;
}
