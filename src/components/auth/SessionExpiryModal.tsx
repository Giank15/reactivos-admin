'use client';

import { useAuth } from '@/hooks/useAuth';
import { useUiStore } from '@/store/ui.store';
import { useI18n } from '@/providers/I18nProvider';
import { useEffect, useState } from 'react';
import { APP_CONSTANTS } from '@/config/constants';
import styles from '@/styles/SessionExpiryModal.module.css';

import { IconAlertTriangle, IconClock } from '@tabler/icons-react';

export function SessionExpiryModal() {
    const { sessionPromptOpen, setSessionPromptOpen } = useUiStore();
    const { refreshSession, logout } = useAuth();
    const { t } = useI18n();
    const [timeLeft, setTimeLeft] = useState(APP_CONSTANTS.AUTH.SESSION_MODAL_COUNTDOWN_SEC); // seconds to decide

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (sessionPromptOpen) {
            setTimeLeft(APP_CONSTANTS.AUTH.SESSION_MODAL_COUNTDOWN_SEC);
            timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        setSessionPromptOpen(false);
                        logout();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [sessionPromptOpen, logout, setSessionPromptOpen]);

    if (!sessionPromptOpen) return null;

    const handleStay = async () => {
        setSessionPromptOpen(false);
        try {
            await refreshSession();
        } catch {
            await logout();
        }
    };

    const handleLogout = () => {
        setSessionPromptOpen(false);
        logout();
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.iconWrapper}>
                    <IconAlertTriangle size={36} stroke={1.5} />
                </div>
                <h3>{t('auth.sessionExpiring')}</h3>
                <p>
                    {t('auth.sessionExpiringDesc')}
                    <br />
                    <span className={styles.timer}>
                        {timeLeft}
                    </span>
                    {t('common.seconds')}
                </p>
                <div className={styles.actions}>
                    <button onClick={handleLogout} className="btn btn-secondary">
                        {t('auth.logout')}
                    </button>
                    <button onClick={handleStay} className="btn btn-primary">
                        {t('auth.stayLoggedIn')}
                    </button>
                </div>
            </div>
        </div>
    );
}
