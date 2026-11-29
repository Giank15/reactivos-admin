import Link from 'next/link';
import Image from 'next/image';
import styles from '@/styles/ErrorPage.module.css';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <Image
          src="/logos/KTAMARAN-LOGO-BLANCO.png"
          alt="Ktamaran Luxury"
          width={551}
          height={265}
          className={styles.logo}
          style={{ width: 'auto', height: 64, objectFit: 'contain' }}
        />
        <h1 className={styles.errorCode}>404</h1>
        <h2 className={styles.title}>Página no encontrada</h2>
        <p className={styles.description}>
          Lo sentimos, la página que estás buscando no existe o ha sido movida a otra ubicación.
        </p>
        <Link href="/" className={styles.button}>
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}
