'use client'; // Error components must be Client Components

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '@/styles/ErrorPage.module.css';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <Image
          src="/logos/KTAMARAN-LOGO.png"
          alt="Ktamaran Luxury"
          width={551}
          height={265}
          className={styles.logo}
          style={{ width: 'auto', height: 64, objectFit: 'contain' }}
        />
        <div className={styles.errorIcon}>
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" viewBox="0 0 256 256" style={{ margin: '0 auto' }}>
            <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z"></path>
          </svg>
        </div>
        <h2 className={styles.title}>Algo salió mal</h2>
        <p className={styles.description}>
          Ocurrió un error inesperado. Por favor, intenta de nuevo o vuelve a la página principal.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={() => reset()}
            className={styles.button}
            style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}
          >
            Intentar de nuevo
          </button>
          <Link href="/" className={styles.button}>
            Volver al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
