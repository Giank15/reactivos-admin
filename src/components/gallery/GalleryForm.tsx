'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import {
  Gallery,
  CreateGalleryDto,
  UpdateGalleryDto,
  GalleryLabelItem,
  type GalleryLabel,
} from '@/types/gallery.types';
import { FileUpload } from '@/components/ui/FileUpload';
import { useGalleryLabels } from '@/hooks/useGalleryLabels';
import { StorageApiService } from '@/services/storage.service';
import styles from '@/styles/EntityForm.module.css';

interface GalleryFormProps {
  toEdit?: Gallery | null;
  submitLabel?: string;
  onSubmit: (data: CreateGalleryDto | UpdateGalleryDto) => Promise<void>;
  onCancel: () => void;
}

const EMPTY: {
  slug: string;
  name: string;
  description: string;
  label: GalleryLabel;
  image: string;
} = {
  slug: '',
  name: '',
  description: '',
  label: 'general',
  image: '',
};

const FALLBACK_LABELS: GalleryLabelItem[] = [
  { _id: 'general', slug: 'general', name: 'General', description: '', color: '#22c55e', order: 1, createdAt: '' },
  { _id: 'instalacion', slug: 'instalacion', name: 'Instalación', description: '', color: '#3b7ddd', order: 2, createdAt: '' },
  { _id: 'estante', slug: 'estante', name: 'Estante', description: '', color: '#dd893b', order: 3, createdAt: '' },
  { _id: 'personal', slug: 'personal', name: 'Personal', description: '', color: '#f59e0b', order: 4, createdAt: '' },
  { _id: 'instrumento', slug: 'instrumento', name: 'Instrumento', description: '', color: '#8b5cf6', order: 5, createdAt: '' },
  { _id: 'reactivo', slug: 'reactivo', name: 'Reactivo', description: '', color: '#ec4899', order: 6, createdAt: '' },
];

export function GalleryForm({
  toEdit,
  submitLabel,
  onSubmit,
  onCancel,
}: GalleryFormProps) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { items: labelItems, loading: labelsLoading } = useGalleryLabels(100);

  // ── Lógica de limpieza de archivos huérfanos ──
  const uploadedRef = useRef<Set<string>>(new Set());
  const pendingKeepRef = useRef<Set<string>>(new Set());

  const releaseUpload = (url?: string) => {
    if (!url || !uploadedRef.current.has(url)) return;
    uploadedRef.current.delete(url);
    StorageApiService.delete(url).catch((err) =>
      console.error('No se pudo borrar el archivo', url, err),
    );
  };

  const discardOrphans = useCallback(async () => {
    const keep = pendingKeepRef.current;
    const orphans = [...uploadedRef.current].filter((u) => !keep.has(u));
    uploadedRef.current.clear();
    await Promise.allSettled(orphans.map((u) => StorageApiService.delete(u)));
  }, []);

  useEffect(() => {
    return () => { void discardOrphans(); };
  }, [discardOrphans]);

  const handleCancel = async () => {
    await discardOrphans();
    onCancel();
  };

  const labels = useMemo(() => {
    const source = labelItems.length > 0 ? labelItems : FALLBACK_LABELS;
    return [...source].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name),
    );
  }, [labelItems]);

  useEffect(() => {
    if (toEdit) {
      setForm({
        slug: toEdit.slug || '',
        name: toEdit.name || '',
        description: toEdit.description || '',
        label: toEdit.label || 'cultural',
        image: toEdit.image || '',
      });
    }
  }, [toEdit]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleFileChange = (url: string) => {
    const previous = form.image;
    if (previous && previous !== url) releaseUpload(previous);
    if (url) uploadedRef.current.add(url);
    setForm((p) => ({ ...p, image: url }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload: CreateGalleryDto = {
        name: form.name.trim(),
        description: form.description.trim(),
        label: form.label.trim(),
        image: form.image.trim(),
      };
      if (form.slug.trim()) payload.slug = form.slug.trim();

      if (!payload.image) {
        setError('Debes subir una imagen');
        setLoading(false);
        return;
      }

      // Registrar el archivo antes de guardar para que no se borre por accidente
      pendingKeepRef.current = new Set([payload.image]);

      await onSubmit(payload);
      await discardOrphans();
    } catch (err: any) {
      pendingKeepRef.current = new Set(); // Falló: nada está a salvo
      setError(err.message || 'Error al guardar');
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={`${styles.field} ${styles.full}`}>
        <label htmlFor="gallery-name">Nombre *</label>
        <input
          type="text"
          id="gallery-name"
          name="name"
          className="input"
          value={form.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="gallery-slug">Slug (opcional)</label>
        <input
          type="text"
          id="gallery-slug"
          name="slug"
          className="input"
          value={form.slug}
          onChange={handleChange}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="gallery-label">Etiqueta *</label>
        <select
          id="gallery-label"
          name="label"
          className="input"
          value={form.label}
          onChange={handleChange}
        >
          {labelsLoading && <option value="">Cargando etiquetas...</option>}
          {!labelsLoading &&
            labels.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
        </select>
      </div>

      <div className={`${styles.field} ${styles.full}`}>
        <label htmlFor="gallery-description">Descripción</label>
        <textarea
          id="gallery-description"
          name="description"
          className="input"
          value={form.description}
          onChange={handleChange}
          rows={2}
        />
      </div>

      <div className={`${styles.field} ${styles.full}`}>
        <label>Imagen *</label>
        <FileUpload
          value={form.image}
          onChange={handleFileChange}
          folder="gallery"
          accept="image"
        />
      </div>

      {error && <span className={styles.errorText}>{error}</span>}

      <div className={styles.actions}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleCancel}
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