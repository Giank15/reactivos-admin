// src/components/ui/GalleryUpload.tsx
'use client';

import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { StorageApiService, UploadFolder } from '@/services/storage.service';
import { Skeleton } from '@/components/ui/Skeleton';
import styles from '@/styles/ui/FileUpload.module.css';

export interface GalleryUploadRef {
  /** Llamar cuando el formulario padre guarda con éxito para no borrar los archivos */
  commit: () => void;
  /** Llamar cuando se cancela el formulario para borrar las subidas de esta sesión */
  discardOrphans: () => Promise<void>;
}

interface GalleryUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: UploadFolder;
  label?: string;
}

const MAX_SIZE_MB = 5;

export const GalleryUpload = forwardRef<GalleryUploadRef, GalleryUploadProps>(
  ({ value, onChange, folder, label }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Rastrea las URLs subidas en esta sesión
    const uploadedRef = useRef<Set<string>>(new Set());

    // Exponer métodos al padre
    useImperativeHandle(ref, () => ({
      commit: () => {
        // El formulario se guardó, por lo que estos archivos ya no son huérfanos.
        // Vaciamos el Set para que el unmount no los borre.
        uploadedRef.current.clear();
      },
      discardOrphans: async () => {
        // Borrar todo lo que se subió en esta sesión
        const orphans = [...uploadedRef.current];
        uploadedRef.current.clear();
        await Promise.allSettled(orphans.map((u) => StorageApiService.delete(u)));
      },
    }));

    // Limpieza automática si el componente se desmonta sin un commit previo
    useEffect(() => {
      return () => {
        // Si quedan archivos aquí, significa que el usuario cerró el modal
        // sin guardar (o sin llamar a commit). Los borramos.
        const orphans = [...uploadedRef.current];
        uploadedRef.current.clear();
        if (orphans.length > 0) {
          void Promise.allSettled(orphans.map((u) => StorageApiService.delete(u)));
        }
      };
    }, []);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`El archivo excede el máximo de ${MAX_SIZE_MB}MB`);
        e.target.value = '';
        return;
      }

      setError(null);
      setUploading(true);
      try {
        const url = await StorageApiService.upload(file, folder);
        uploadedRef.current.add(url); // Registrar la subida
        onChange([...value, url]);
      } catch (err: any) {
        setError(err.message || 'Error al subir el archivo');
      } finally {
        setUploading(false);
        e.target.value = '';
      }
    };

    const handleRemove = (index: number) => {
      const urlToRemove = value[index];

      // Si la imagen se subió en esta sesión, la borramos inmediatamente del storage
      // (porque aún no ha sido guardada en la base de datos).
      if (uploadedRef.current.has(urlToRemove)) {
        uploadedRef.current.delete(urlToRemove);
        StorageApiService.delete(urlToRemove).catch((err) =>
          console.error('Error al borrar archivo descartado', err)
        );
      }

      onChange(value.filter((_, i) => i !== index));
    };

    return (
      <div className={styles.wrapper}>
        {label && <label className={styles.label}>{label}</label>}

        <div className={styles.galleryGrid}>
          {value.map((url, i) => (
            <div key={url} className={styles.galleryItem}>
              <img src={url} alt="" className={styles.galleryImage} />
              <button
                type="button"
                className={styles.galleryRemoveBtn}
                onClick={() => handleRemove(i)}
                title="Quitar imagen"
              >
                ×
              </button>
            </div>
          ))}

          {uploading ? (
            <Skeleton height="90px" width="90px" borderRadius="8px" />
          ) : (
            <button
              type="button"
              className={styles.galleryAddBtn}
              onClick={() => inputRef.current?.click()}
            >
              + Agregar
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className={styles.hiddenInput}
        />

        {error && <span className={styles.errorText}>{error}</span>}
      </div>
    );
  }
);

GalleryUpload.displayName = 'GalleryUpload';