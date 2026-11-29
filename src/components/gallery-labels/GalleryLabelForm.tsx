'use client';

import { useEffect, useState } from 'react';
import {
  CreateGalleryLabelDto,
  GalleryLabelItem,
  UpdateGalleryLabelDto,
} from '@/types/gallery.types';
import styles from '@/styles/EntityForm.module.css';

interface GalleryLabelFormProps {
  toEdit?: GalleryLabelItem | null;
  submitLabel?: string;
  onSubmit: (data: CreateGalleryLabelDto | UpdateGalleryLabelDto) => Promise<void>;
  onCancel: () => void;
}

const EMPTY = {
  slug: '',
  name: '',
  description: '',
  color: '#3b7ddd',
  order: '0',
};

export function GalleryLabelForm({
  toEdit,
  submitLabel,
  onSubmit,
  onCancel,
}: GalleryLabelFormProps) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (toEdit) {
      setForm({
        slug: toEdit.slug || '',
        name: toEdit.name || '',
        description: toEdit.description || '',
        color: toEdit.color || '#3b7ddd',
        order: String(toEdit.order ?? 0),
      });
    }
  }, [toEdit]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload: CreateGalleryLabelDto = {
        name: form.name.trim(),
        description: form.description.trim(),
        color: form.color.trim(),
        order: Number.parseInt(form.order, 10) || 0,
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
      <div className={`${styles.field} ${styles.full}`}>
        <label htmlFor="gallery-label-name">Nombre *</label>
        <input
          id="gallery-label-name"
          name="name"
          className="input"
          value={form.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="gallery-label-slug">Slug (opcional)</label>
        <input
          id="gallery-label-slug"
          name="slug"
          className="input"
          value={form.slug}
          onChange={handleChange}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="gallery-label-order">Orden</label>
        <input
          type="number"
          id="gallery-label-order"
          name="order"
          className="input"
          min={0}
          value={form.order}
          onChange={handleChange}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="gallery-label-color">Color</label>
        <input
          type="color"
          id="gallery-label-color"
          name="color"
          className="input"
          value={form.color}
          onChange={handleChange}
        />
      </div>

      <div className={`${styles.field} ${styles.full}`}>
        <label htmlFor="gallery-label-description">Descripción</label>
        <textarea
          id="gallery-label-description"
          name="description"
          className="input"
          value={form.description}
          onChange={handleChange}
          rows={3}
        />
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
