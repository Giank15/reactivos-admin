'use client';

import { useState } from 'react';
import { useI18n } from '@/providers/I18nProvider';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import styles from '@/styles/CookieConsent.module.css';

export function CookieConsent() {
    const { t } = useI18n();
    const { showBanner, preferences, acceptAll, rejectAll, savePreferences } = useCookieConsent();
    const [showCustomize, setShowCustomize] = useState(false);
    const [localPrefs, setLocalPrefs] = useState(preferences);

    if (!showBanner) return null;

    if (showCustomize) {
        return (
            <div className={styles.overlay}>
                <div className={`${styles.modal} animate-slide-up`}>
                    <h2 className={styles.title}>{t('cookies.title')}</h2>
                    <p className={styles.description}>{t('cookies.description')}</p>

                    <div className={styles.categories}>
                        <div className={styles.category}>
                            <div className={styles.categoryHeader}>
                                <span className={styles.categoryName}>{t('cookies.necessary')}</span>
                                <span className={styles.alwaysActive}>{t('cookies.alwaysActive')}</span>
                            </div>
                            <p className={styles.categoryDesc}>{t('cookies.necessaryDesc')}</p>
                        </div>

                        <div className={styles.category}>
                            <div className={styles.categoryHeader}>
                                <span className={styles.categoryName}>{t('cookies.analytics')}</span>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        checked={localPrefs.analytics}
                                        onChange={(e) =>
                                            setLocalPrefs({ ...localPrefs, analytics: e.target.checked })
                                        }
                                    />
                                    <span className={styles.slider}></span>
                                </label>
                            </div>
                            <p className={styles.categoryDesc}>{t('cookies.analyticsDesc')}</p>
                        </div>

                        <div className={styles.category}>
                            <div className={styles.categoryHeader}>
                                <span className={styles.categoryName}>{t('cookies.marketing')}</span>
                                <label className={styles.toggle}>
                                    <input
                                        type="checkbox"
                                        checked={localPrefs.marketing}
                                        onChange={(e) =>
                                            setLocalPrefs({ ...localPrefs, marketing: e.target.checked })
                                        }
                                    />
                                    <span className={styles.slider}></span>
                                </label>
                            </div>
                            <p className={styles.categoryDesc}>{t('cookies.marketingDesc')}</p>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button className="btn btn-secondary" onClick={() => setShowCustomize(false)}>
                            {t('common.back')}
                        </button>
                        <button className="btn btn-primary" onClick={() => savePreferences(localPrefs)}>
                            {t('cookies.save')}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`${styles.banner} animate-slide-up`}>
            <div className={styles.bannerContent}>
                <div className={styles.bannerText}>
                    <h3 className={styles.bannerTitle}>{t('cookies.title')}</h3>
                    <p className={styles.bannerDesc}>{t('cookies.description')}</p>
                </div>
                <div className={styles.bannerActions}>
                    <button className="btn btn-ghost btn-sm" onClick={rejectAll}>
                        {t('cookies.rejectAll')}
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => setShowCustomize(true)}>
                        {t('cookies.customize')}
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={acceptAll}>
                        {t('cookies.acceptAll')}
                    </button>
                </div>
            </div>
        </div>
    );
}
