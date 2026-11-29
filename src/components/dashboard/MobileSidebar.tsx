'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useI18n } from '@/providers/I18nProvider';
import { usePermissions } from '@/hooks/usePermissions';
import { useSidebar } from '@/hooks/useSidebar';
import { X } from '@phosphor-icons/react';
import {
  NAVIGATION_CONFIG,
  MenuItem,
  canAccessMenuItem,
} from '@/config/navigation.config';
import styles from '@/styles/MobileSidebar.module.css';

export function MobileSidebar() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { can, hasRole } = usePermissions();
  const { isOpen, setOpen } = useSidebar();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Filter sections that have at least one permitted item
  const filteredSections = NAVIGATION_CONFIG
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        canAccessMenuItem(item, { can, hasRole }),
      ),
    }))
    .filter((section) => section.items.length > 0);

  const isItemActive = (item: MenuItem) =>
    pathname === item.href ||
    (item.href !== '/dashboard' && pathname.startsWith(item.href));

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={() => setOpen(false)}>
      <div
        ref={drawerRef}
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <Link href="/dashboard" className={styles.brand} onClick={() => setOpen(false)}>
            <Image
              src="/logos/KTAMARAN-LOGO-BLANCO.png"
              alt="Ktamaran Luxury"
              width={551}
              height={265}
              priority
              style={{
                width: 'auto',
                height: 34,
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
              }}
            />
          </Link>
          <button
            className={styles.closeBtn}
            onClick={() => setOpen(false)}
            aria-label={t('common.close')}
          >
            <X size={20} weight="regular" />
          </button>
        </div>

        <nav className={styles.navScroll}>
          {filteredSections.map((section, idx) => (
            <div key={idx} className={styles.navSection}>
              <div className={styles.sectionTitle}>
                {t(section.titleKey)}
              </div>
              {section.items.map((item) => {
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`${styles.navItem} ${active ? styles.active : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    <div className={styles.activeIndicator} />
                    <span className={styles.navIcon}>{item.icon}</span>
                    <span className={styles.navLabel}>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
