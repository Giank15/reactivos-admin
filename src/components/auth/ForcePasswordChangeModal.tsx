'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { config } from '@/config/env';
import { useToast } from '@/providers/ToastProvider';

export function ForcePasswordChangeModal() {
    const { user } = useAuth();
    const { setUser } = useAuthStore();
    const toast = useToast();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    if (!user || !user.requiresPasswordChange) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword.length < 6) {
            return toast.error('La contraseña debe tener al menos 6 caracteres');
        }
        if (newPassword !== confirmPassword) {
            return toast.error('Las contraseñas no coinciden');
        }

        try {
            setLoading(true);
            const res = await fetch(`${config.apiUrl}/auth/change-first-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newPassword }),
                credentials: 'include',
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Error al cambiar la contraseña');
            }

            toast.success('Contraseña actualizada correctamente');

            // Re-fetch me or just manually clear the flag in the local state
            setUser({ ...user, requiresPasswordChange: false });

        } catch (error: any) {
            toast.error(error.message || 'Ocurrió un error inesperado');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--color-bg-primary)',
            backdropFilter: 'blur(10px)',
            padding: 'var(--space-4)'
        }}>
            <div className="card" style={{ maxWidth: '450px', width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-xl)' }}>
                <h2 style={{ marginBottom: 'var(--space-2)' }}>Bienvenido, {user.firstName}</h2>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-6)' }}>
                    Por motivos de seguridad, debes cambiar la contraseña temporal que se te asignó antes de poder continuar al panel.
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', textAlign: 'left' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>
                            Nueva contraseña
                        </label>
                        <input
                            type="password"
                            className="input"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>
                            Confirmar nueva contraseña
                        </label>
                        <input
                            type="password"
                            className="input"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repite tu nueva contraseña"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-full"
                        disabled={loading}
                        style={{ marginTop: 'var(--space-4)' }}
                    >
                        {loading ? 'Actualizando...' : 'Cambiar contraseña e ingresar'}
                    </button>
                </form>
            </div>
        </div>
    );
}
