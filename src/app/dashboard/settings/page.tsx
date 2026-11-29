'use client';

import { useI18n } from '@/providers/I18nProvider';
import { useTheme } from '@/hooks/useTheme';
import { locales, localeNames, Locale } from '@/lib/i18n';
import { Theme } from '@/store/theme.store';
import { IconSun, IconMoon, IconDeviceDesktop } from '@tabler/icons-react';

export default function SettingsPage() {
    const { t, locale, setLocale } = useI18n();
    const { theme, setTheme, resolvedTheme } = useTheme();

    const themes: { value: Theme; labelKey: string }[] = [
        { value: 'light', labelKey: 'settings.lightMode' },
        { value: 'dark', labelKey: 'settings.darkMode' },
        { value: 'system', labelKey: 'settings.systemMode' },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', animation: 'fadeIn 0.3s ease' }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)' }}>
                {t('settings.title')}
            </h2>

            {/* Appearance */}
            <div className="card" style={{ padding: 'var(--space-6)' }}>
                <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-4)' }}>
                    {t('settings.appearance')}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', marginBottom: 'var(--space-2)' }}>
                            {t('settings.theme')}
                        </label>
                        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                            {themes.map((th) => (
                                <button
                                    key={th.value}
                                    className={`btn ${theme === th.value ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                                    onClick={() => setTheme(th.value)}
                                >
                                    {th.value === 'light' ? <IconSun size={16} stroke={1.5} style={{ marginRight: 4 }} /> : th.value === 'dark' ? <IconMoon size={16} stroke={1.5} style={{ marginRight: 4 }} /> : <IconDeviceDesktop size={16} stroke={1.5} style={{ marginRight: 4 }} />}
                                    {t(th.labelKey)}
                                </button>
                            ))}
                        </div>
                        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', marginTop: 'var(--space-2)' }}>
                            Current: {resolvedTheme}
                        </p>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', marginBottom: 'var(--space-2)' }}>
                            {t('settings.language')}
                        </label>
                        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            {locales.map((loc) => (
                                <button
                                    key={loc}
                                    className={`btn ${locale === loc ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                                    onClick={() => setLocale(loc as Locale)}
                                >
                                    {localeNames[loc]}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
