// src/components/ui/GalleryUpload.tsx
'use client';

import { useRef, useState } from 'react';
import { StorageApiService, UploadFolder } from '@/services/storage.service';
import { Skeleton } from '@/components/ui/Skeleton';
import styles from '@/styles/ui/ImageUpload.module.css';

interface GalleryUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  folder: UploadFolder;
  label?: string;
}

const MAX_SIZE_MB = 5;

export function GalleryUpload({
  value,
  onChange,
  folder,
  label,
}: GalleryUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      onChange([...value, url]);
    } catch (err: any) {
      setError(err.message || 'Error al subir el archivo');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = (index: number) => {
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