'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useI18n } from '@/providers/I18nProvider';
import { usePermissions } from '@/hooks/usePermissions';
import { useSidebar } from '@/hooks/useSidebar';
import { List } from '@phosphor-icons/react';
import {
  NAVIGATION_CONFIG,
  MenuItem,
  canAccessMenuItem,
} from '@/config/navigation.config';
import styles from '@/styles/Sidebar.module.css';

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { can, hasRole } = usePermissions();
  const { isCollapsed, toggleCollapse } = useSidebar();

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

  return (
    <aside
      className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}
    >
      {/* Header / Brand Area */}
      <div className={styles.header}>
        <Link href="/dashboard" className={styles.brand}>
          <Image
            src="/logos/KTAMARAN-LOGO-BLANCO.png"
            alt="Ktamaran Luxury"
            width={551}
            height={265}
            priority
            style={{
              width: 'auto',
              height: isCollapsed ? 78 : 102,
              objectFit: 'contain',
              filter: 'brightness(0) invert(1)',
            }}
          />
        </Link>
        <button
          className={styles.collapseBtn}
          onClick={toggleCollapse}
          aria-label={isCollapsed ? t('sidebar.expand') : t('sidebar.collapse')}
          title={isCollapsed ? t('sidebar.expand') : t('sidebar.collapse')}
        >
          <List size={20} weight="bold" />
        </button>
      </div>

      {/* Scrollable Navigation Area */}
      <nav className={styles.navScroll}>
        {filteredSections.map((section, idx) => (
          <div key={idx} className={styles.navSection}>
            <div className={styles.sectionTitle}>
              {t(section.titleKey)}
            </div>
            {section.items.map((item) => {
              const active = isItemActive(item);
              return (
                <div key={item.key} className={styles.tooltipContainer}>
                  <Link
                    href={item.href}
                    className={`${styles.navItem} ${active ? styles.active : ''}`}
                  >
                    <div className={styles.activeIndicator} />
                    <span className={styles.navIcon}>{item.icon}</span>
                    <span className={styles.navLabel}>{t(item.labelKey)}</span>
                  </Link>
                  <div className={styles.tooltip}>{t(item.labelKey)}</div>
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Area removed as hamburger toggles both states now */}
    </aside>
  );
}
