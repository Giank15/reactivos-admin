'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/providers/I18nProvider';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { useSidebar } from '@/hooks/useSidebar';
import { Locale } from '@/lib/i18n';
import {
  List,
  Sun,
  Moon,
  SignOut,
  User,
  Translate,
  Check,
  SquaresFour,
  Users,
  ShieldCheck,
  Gear,
  CalendarBlank,
  Storefront,
  GraduationCap,
  MapPin,
  Buildings,
} from '@phosphor-icons/react';
import styles from '@/styles/Header.module.css';

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { toggle } = useSidebar();
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const pathname = usePathname();

  const pageInfo = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean);
    let segment = segments[segments.length - 1] || 'dashboard';
    // For create/edit sub-routes, resolve back to the resource segment
    // so the header shows e.g. "Ofertas turísticas" instead of "New".
    if (segment === 'new') {
      segment = segments[segments.length - 2] || 'dashboard';
    } else if (segment === 'edit') {
      segment = segments[segments.length - 3] || 'dashboard';
    }
    const pages: Record<
      string,
      { title: string; subtitle: string; icon: string }
    > = {
      dashboard: {
        title: 'Inicio',
        subtitle: 'Resumen general',
        icon: 'dashboard',
      },
      events: {
        title: 'Eventos',
        subtitle: 'Agenda turística de Manta',
        icon: 'events',
      },
      offers: {
        title: 'Ofertas turísticas',
        subtitle: 'Planes y servicios turísticos',
        icon: 'offers',
      },
      organizations: {
        title: 'Organizaciones',
        subtitle: 'Entidades colaboradoras y aliadas',
        icon: 'organizations',
      },
      trainings: {
        title: 'Capacitaciones',
        subtitle: 'Cursos del sector turístico',
        icon: 'trainings',
      },
      destinations: {
        title: 'Destinos y hospedajes',
        subtitle: 'Destinos turísticos y servicios MICE destacados',
        icon: 'destinations',
      },
      gallery: {
        title: 'Galería',
        subtitle: 'Imágenes del sitio',
        icon: 'gallery',
      },
      banners: {
        title: 'Banners',
        subtitle: 'Imágenes de promoción',
        icon: 'banners',
      },
      users: {
        title: 'Usuarios',
        subtitle: 'Gestión de usuarios del sistema',
        icon: 'users',
      },
      roles: {
        title: 'Roles y Permisos',
        subtitle: 'Control de acceso',
        icon: 'roles',
      },
      settings: {
        title: 'Configuración',
        subtitle: 'Ajustes del sistema',
        icon: 'settings',
      },
    };
    return (
      pages[segment] || {
        title: segment.charAt(0).toUpperCase() + segment.slice(1),
        subtitle: '',
        icon: 'dashboard',
      }
    );
  }, [pathname]);

  const PageIcon = useMemo(() => {
    const icons: Record<string, React.ReactNode> = {
      dashboard: <SquaresFour size={20} weight="regular" />,
      offers: <Storefront size={20} weight="regular" />,
      trainings: <GraduationCap size={20} weight="regular" />,
      organizations: <Buildings size={20} weight="regular" />,
      events: <CalendarBlank size={20} weight="regular" />,
      destinations: <MapPin size={20} weight="regular" />,
      users: <Users size={20} weight="regular" />,
      roles: <ShieldCheck size={20} weight="regular" />,
      settings: <Gear size={20} weight="regular" />,
    };
    return icons[pageInfo.icon] || icons.dashboard;
  }, [pageInfo.icon]);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          className={`${styles.menuBtn} hide-desktop`}
          onClick={toggle}
          aria-label="Menu"
        >
          <List size={22} weight="regular" />
        </button>
        <div className={styles.pageIcon}>{PageIcon}</div>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>{pageInfo.title}</h1>
          {pageInfo.subtitle && (
            <span className={styles.subtitle}>{pageInfo.subtitle}</span>
          )}
        </div>
      </div>

      <div className={styles.right}>
        {/* Language dropdown */}
        <div className={styles.dropdownWrapper} ref={langRef}>
          <button
            className={styles.iconBtn}
            onClick={() => {
              setLangOpen(!langOpen);
              setProfileOpen(false);
            }}
            aria-label={t('settings.language')}
          >
            <Translate size={20} weight="regular" />
          </button>
          {langOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownTitle}>
                {t('settings.language')}
              </div>
              <button
                className={styles.dropdownItem}
                onClick={() => {
                  setLocale('es' as Locale);
                  setLangOpen(false);
                }}
              >
                Español
                {locale === 'es' && (
                  <Check size={14} weight="bold" className={styles.checkIcon} />
                )}
              </button>
              <button
                className={styles.dropdownItem}
                onClick={() => {
                  setLocale('en' as Locale);
                  setLangOpen(false);
                }}
              >
                English
                {locale === 'en' && (
                  <Check size={14} weight="bold" className={styles.checkIcon} />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          className={styles.iconBtn}
          onClick={toggleTheme}
          aria-label={
            resolvedTheme === 'dark'
              ? t('settings.lightMode')
              : t('settings.darkMode')
          }
        >
          {resolvedTheme === 'dark' ? (
            <Sun size={20} weight="regular" />
          ) : (
            <Moon size={20} weight="regular" />
          )}
        </button>

        {/* Profile dropdown */}
        {user && (
          <div className={styles.dropdownWrapper} ref={profileRef}>
            <button
              className={styles.profileBtn}
              onClick={() => {
                setProfileOpen(!profileOpen);
                setLangOpen(false);
              }}
              aria-label="Profile"
            >
              <div className={styles.avatar}>
                <User size={18} weight="regular" />
              </div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>
                  {user.firstName} {user.lastName}
                </span>
                <span className={styles.profileRole}>
                  {typeof user.role === 'object' ? user.role?.name : user.role}
                </span>
              </div>
            </button>

            {profileOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownHeader}>
                  <span className={styles.dropdownName}>
                    {user.firstName} {user.lastName}
                  </span>
                  <span className={styles.dropdownRole}>
                    {typeof user.role === 'object'
                      ? user.role?.name
                      : user.role}
                  </span>
                  <span className={styles.dropdownEmail}>{user.email}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <button
                  className={`${styles.dropdownItem} ${styles.dangerItem}`}
                  onClick={logout}
                >
                  <SignOut size={16} weight="regular" />
                  {t('auth.logout')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
