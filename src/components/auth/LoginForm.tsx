'use client';

import { useState, FormEvent } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Image from 'next/image';
import { useI18n } from '@/providers/I18nProvider';
import { useToast } from '@/providers/ToastProvider';
import styles from '@/styles/LoginForm.module.css';

export function LoginForm() {
  const { login } = useAuth();
  const { t } = useI18n();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      toast.error(
        t('auth.invalidCredentials', { defaultValue: 'Credenciales incorrectas' }),
        'Error de autenticación',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>
        <Image
          src="/logos/KTAMARAN-LOGO.png"
          alt="Ktamaran Luxury"
          width={551}
          height={265}
          className={styles.logo}
          priority
          style={{ width: 'auto', height: 176, objectFit: 'contain' }}
        />

        <form onSubmit={handleSubmit} className={styles.form}>

          <div className={styles.inputWrapper}>
            <input
              id="login-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.email', { defaultValue: 'Correo electrónico' })}
              required
              autoComplete="email"
              autoFocus
            />
          </div>

          <div className={styles.inputWrapper}>
            <input
              id="login-password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.password', { defaultValue: 'Contraseña' })}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading
              ? t('common.loading', { defaultValue: 'Cargando...' })
              : t('auth.signIn', { defaultValue: 'Iniciar sesión' })}
          </button>
        </form>

      </div>
    </div>
  );
}
