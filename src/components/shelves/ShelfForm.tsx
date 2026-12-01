'use client';

import { useState, useEffect } from 'react';
import {
    Shelf,
    CreateShelfDto,
    UpdateShelfDto,
} from '@/types/shelf.types';
import { useBuildings } from '@/hooks/useBuildings';
import styles from '@/styles/EntityForm.module.css';

interface ShelfFormProps {
    toEdit?: Shelf | null;
    submitLabel?: string;
    onSubmit: (data: CreateShelfDto | UpdateShelfDto) => Promise<void>;
    onCancel: () => void;
}

interface ShelfFormState {
    slug: string;
    buildingId: string;
    name: string;
    description: string;
    isActive: boolean;
}

const EMPTY: ShelfFormState = {
    slug: '',
    buildingId: '',
    name: '',
    description: '',
    isActive: true,
};

export function ShelfForm({
    toEdit,
    submitLabel,
    onSubmit,
    onCancel,
}: ShelfFormProps) {
    const { buildings: availableBuildings, buildingLoading: loadingBuildings } = useBuildings(1000);
    const [form, setForm] = useState(EMPTY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!toEdit) {
            setForm(EMPTY);
            return;
        }

        // buildingId puede venir string (raw) u objeto (populate).
        const buildingId = typeof toEdit.buildingId === 'string'
            ? toEdit.buildingId
            : (toEdit.buildingId?._id ?? '');

        setForm({
            slug: toEdit.slug || '',
            buildingId,
            name: toEdit.name,
            description: toEdit.description || '',
            isActive: toEdit.isActive,
        });
    }, [toEdit]);

    const getBuildingLabel = (buildingId: string) => {
        const found = availableBuildings.find((b) => b._id === buildingId);
        if (found?.name) {
            return found.location ? `${found.name} — ${found.location}` : found.name;
        }
        // Fallback: si toEdit trae el building poblado, mostramos su nombre.
        if (toEdit && typeof toEdit.buildingId === 'object' && toEdit.buildingId.name) {
            return toEdit.buildingId.name;
        }
        return buildingId || 'Edificio desconocido';
    };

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
                    : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const payload: CreateShelfDto = {
                buildingId: form.buildingId,
                name: form.name.trim(),
                description: form.description.trim() || undefined,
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
                <label htmlFor="shelf-name">Nombre del estante*</label>
                <input
                    type="text"
                    id="shelf-name"
                    name="name"
                    className="input"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ej: A1, Estante 3, Bodega Norte"
                    required
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="shelf-buildingId">Edificio / Bodega*</label>
                <select
                    id="shelf-buildingId"
                    name="buildingId"
                    className="input"
                    value={form.buildingId}
                    onChange={handleChange}
                    disabled={loadingBuildings}
                    required
                >
                    <option value="">— Selecciona un edificio —</option>
                    {/* Fallback: si el building seleccionado no está en la lista
                        (fue borrado, o el hook no lo trajo por paginación), lo
                        mostramos igual para no perder la edición. */}
                    {form.buildingId &&
                        !availableBuildings.some((b) => b._id === form.buildingId) && (
                            <option value={form.buildingId}>
                                {getBuildingLabel(form.buildingId)}
                            </option>
                        )}
                    {availableBuildings.map((b) => (
                        <option key={b._id} value={b._id}>
                            {b.name}{b.location ? ` — ${b.location}` : ''}
                        </option>
                    ))}
                </select>
            </div>

            <div className={styles.field}>
                <label htmlFor="shelf-slug">Slug (opcional)</label>
                <input
                    type="text"
                    id="shelf-slug"
                    name="slug"
                    className="input"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Se genera automáticamente"
                />
            </div>

            {/* ── Detalles ── */}
            <div className={styles.section}>Detalles</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="shelf-description">Descripción</label>
                <textarea
                    id="shelf-description"
                    name="description"
                    className="input"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Notas sobre ubicación, condiciones, observaciones…"
                />
            </div>

            {/* ── Visibilidad ── */}
            <div className={styles.section}>Visibilidad</div>

            <div className={`${styles.field} ${styles.checkbox}`}>
                <input
                    type="checkbox"
                    name="isActive"
                    id="shelf-active"
                    checked={form.isActive}
                    onChange={handleChange}
                />
                <label htmlFor="shelf-active">
                    Activo (disponible para asignar reactivos)
                </label>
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