'use client';

import { useState, useEffect } from 'react';
import {
    Manager,
    CreateManagerDto,
    UpdateManagerDto,
} from '@/types/manager.types';
import styles from '@/styles/EntityForm.module.css';
import { FileUpload } from '../ui/FileUpload';

interface ManagerFormProps {
    toEdit?: Manager | null;
    submitLabel?: string;
    onSubmit: (data: CreateManagerDto | UpdateManagerDto) => Promise<void>;
    onCancel: () => void;
}

interface ManagerFormState {
    slug: string;
    name: string;
    professionalTitle: string;
    description: string;
    website: string;
    whatsappNumber: string;
    contactEmail: string[];
    isActive: boolean;
}

const EMPTY: ManagerFormState = {
    slug: '',
    name: '',
    professionalTitle: '',
    description: '',
    website: '',
    whatsappNumber: '',
    contactEmail: [],
    isActive: true,
};

export function ManagerForm({
    toEdit,
    submitLabel,
    onSubmit,
    onCancel,
}: ManagerFormProps) {
    const [form, setForm] = useState(EMPTY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const normalizeString = (value: unknown) => {
            if (value === null || value === undefined) return undefined;
            const normalized = String(value).trim();
            if (!normalized || normalized === 'undefined' || normalized === 'null') return undefined;
            return normalized;
        };

        if (toEdit) {
            setForm({
                slug: toEdit.slug,
                name: toEdit.name,
                professionalTitle: toEdit.professionalTitle || '',
                description: toEdit.description || '',
                website: toEdit.website || '',
                whatsappNumber: toEdit.whatsappNumber || '',
                contactEmail: toEdit.contactEmail || [],
                isActive: toEdit.isActive,
            });
        }
    }, [toEdit]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) => {
        const { name, value, type } = e.target;
        setForm((p) => ({
            ...p,
            [name]:
                type === 'checkbox'
                    ? (e.target as HTMLInputElement).checked
                    : type === 'number'
                        ? Number(value)
                        : value,
        }));
    };

    // Funciones de Emails
    const handleContactEmailChange = (index: number, value: string) => {
        setForm((prev) => {
            const contactEmail = [...prev.contactEmail];
            contactEmail[index] = value;
            return { ...prev, contactEmail };
        });
    };

    const handleAddContactEmailItem = () => {
        setForm((prev) => ({
            ...prev,
            contactEmail: [...prev.contactEmail, ''],
        }));
    };

    const handleRemoveContactEmailItem = (index: number) => {
        setForm((prev) => ({
            ...prev,
            contactEmail: prev.contactEmail.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const contactEmail = form.contactEmail
            .map((item) => item.trim())
            .filter(Boolean);

        try {
            const payload: CreateManagerDto = {
                name: form.name,
                professionalTitle: form.professionalTitle || undefined,
                description: form.description || undefined,
                website: form.website || undefined,
                whatsappNumber: form.whatsappNumber || undefined,
                contactEmail: contactEmail.length ? contactEmail : undefined,
                isActive: form.isActive,
            };
            if (form.slug.trim()) payload.slug = form.slug.trim();
            await onSubmit(payload);
        } catch (err: any) {
            setError(err.message || 'Error al guardar');
            setLoading(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            {/* ── Información general ── */}
            <div className={styles.section}>Información general</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="manager-name">Nombre*</label>
                <input
                    type="text"
                    id="manager-name"
                    name="name"
                    className="input"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="manager-professionalTitle">Título Profesional</label>
                <input
                    type="text"
                    id="manager-professionalTitle"
                    name="professionalTitle"
                    className="input"
                    value={form.professionalTitle}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="manager-slug">Slug (opcional)</label>
                <input
                    type="text"
                    id="manager-slug"
                    name="slug"
                    className="input"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Se genera automáticamente"
                />
            </div>

            {/* ── Detalles del Encargado/a ── */}
            <div className={styles.section}>Detalles del Encargad@</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="Manager-description">Descripción completa</label>
                <textarea
                    id="Manager-description"
                    name="description"
                    className="input"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                />
            </div>

            {/* ── Información de contacto ── */}
            <div className={styles.section}>Información de contacto</div>

            <div className={`${styles.field}`}>
                <label htmlFor="manager-website">Sitio Web (URL)</label>
                <input
                    type="text"
                    id="manager-website"
                    name="website"
                    className="input"
                    value={form.website}
                    onChange={handleChange}
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="manager-whatsappNumber">WhatsApp para consultas</label>
                <input
                    type="text"
                    id="manager-whatsappNumber"
                    name="whatsappNumber"
                    className="input"
                    value={form.whatsappNumber}
                    onChange={handleChange}
                    placeholder="593983053579"
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="manager-contactEmail">Correos electrónicos de contacto*</label>
                {form.contactEmail.length === 0 && (
                    <div style={{ marginBottom: '12px', color: 'var(--color-text-tertiary)' }}>
                        Lista de correos.
                    </div>
                )}
                {form.contactEmail.map((contactEmail, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto',
                            gap: '0.75rem',
                            alignItems: 'flex-end',
                            marginBottom: '0.75rem',
                        }}
                    >
                        <input
                            type="email"
                            name={`contactEmail-${index}`}
                            className="input"
                            placeholder="dpto.comercial@ktamaranluxury.com"
                            value={contactEmail}
                            required
                            onChange={(e) => handleContactEmailChange(index, e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRemoveContactEmailItem(index)}
                        >
                            Eliminar
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleAddContactEmailItem}
                >
                    Agregar correo
                </button>
            </div>

            {/* ── Visibilidad ── */}
            <div className={styles.section}>Visibilidad</div>

            <div className={`${styles.field} ${styles.checkbox}`}>
                <input
                    type="checkbox"
                    name="isActive"
                    id="manager-active"
                    checked={form.isActive}
                    onChange={handleChange}
                />
                <label htmlFor="manager-active">Activo (visible en el sitio)</label>
            </div>

            {error && <span className={styles.errorText}>{error}</span>}

            <div className={styles.actions}>
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={loading}
                >
                    {loading ? 'Guardando...' : submitLabel || 'Guardar'}
                </button>
            </div>
        </form>
    );
}