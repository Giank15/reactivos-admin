'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useStats } from '@/hooks/useStats';
import {
  IconBuildingStore,
  IconCalendarEvent,
  IconMapPin,
  IconPhotoCheck,
  IconBuilding,
  IconPhotoShare,
  IconConfetti,
  IconRosetteDiscount,
  IconGlassFull,
  IconShip,
} from '@tabler/icons-react';
import styles from '@/styles/DashboardPage.module.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const { stats, loading } = useStats();

  const cards = [
    {
      label: 'Laboratorios',
      value: stats.labs,
      href: '/dashboard/labs',
      icon: <IconCalendarEvent size={20} stroke={1.5} />,
      bg: '#e8f5e9',
      color: '#2e7d32',
    },
  ];

  const cardsImage = [
    {
      label: 'Galería',
      value: stats.gallery,
      href: '/dashboard/gallery',
      icon: <IconPhotoShare size={20} stroke={1.5} />,
      bg: '#efd4d4',
      color: '#e60000',
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.welcomeSimple}>
        <div>
          <h1 className={styles.welcomeTitle}>
            Bienvenido{user?.firstName ? `, ${user.firstName}` : ''}
          </h1>
          <p className={styles.welcomeSubtitle}>
            Panel de administración de Ktamaran Luxury
          </p>
        </div>
      </div>

      <div className={styles.statsRow}>
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={styles.statCard}
            style={{ textDecoration: 'none' }}
          >
            <div className={styles.statCardHeader}>
              <div
                className={styles.statCardIcon}
                style={{ background: c.bg, color: c.color }}
              >
                {c.icon}
              </div>
              <span className={styles.statCardLabel}>{c.label}</span>
            </div>
            <div className={styles.statCardBody}>
              <span className={styles.statCardValue}>
                {loading ? '...' : c.value}
              </span>
            </div>
            <span className={styles.statCardSublabel}>
              Gestionar {c.label.toLowerCase()}
            </span>
          </Link>
        ))}
      </div>

      <div className={styles.welcomeSimple}>
        <div>
          <h3 className={styles.welcomeTitle}>
            Opciones de imágenes
          </h3>
        </div>
      </div>

      <div className={styles.statsRow}>
        {cardsImage.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={styles.statCard}
            style={{ textDecoration: 'none' }}
          >
            <div className={styles.statCardHeader}>
              <div
                className={styles.statCardIcon}
                style={{ background: c.bg, color: c.color }}
              >
                {c.icon}
              </div>
              <span className={styles.statCardLabel}>{c.label}</span>
            </div>
            <div className={styles.statCardBody}>
              <span className={styles.statCardValue}>
                {loading ? '...' : c.value}
              </span>
            </div>
            <span className={styles.statCardSublabel}>
              Gestionar {c.label.toLowerCase()}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
