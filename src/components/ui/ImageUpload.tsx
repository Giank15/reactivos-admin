'use client';

import { useRef, useState } from 'react';
import { StorageApiService, UploadFolder } from '@/services/storage.service';
import { Skeleton } from '@/components/ui/Skeleton';
import styles from '@/styles/ui/ImageUpload.module.css';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  accept?: 'image' | 'video';
  label?: string;
}

const ACCEPT_MAP = {
  image: 'image/jpeg,image/png,image/webp',
  video: 'video/mp4',
};

const MAX_SIZE_MB = {
  image: 5,
  video: 150,
};

export function ImageUpload({
  value,
  onChange,
  folder,
  accept = 'image',
  label,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = MAX_SIZE_MB[accept] * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`El archivo excede el máximo de ${MAX_SIZE_MB[accept]}MB`);
      e.target.value = '';
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const url = await StorageApiService.upload(file, folder);
      onChange(url);
    } catch (err: any) {
      setError(err.message || 'Error al subir el archivo');
    } finally {
      setUploading(false);
      e.target.value = ''; // permite volver a seleccionar el mismo archivo si hace falta
    }
  };

  const handleRemove = () => {
    onChange('');
    setError(null);
  };

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}

      {uploading ? (
        <Skeleton height="120px" width="100%" borderRadius="8px" />
      ) : value ? (
        <div className={styles.preview}>
          {accept === 'video' ? (
            <video src={value} className={styles.previewMedia} controls />
          ) : (
            <img src={value} alt="" className={styles.previewMedia} />
          )}
          <div className={styles.previewActions}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => inputRef.current?.click()}
            >
              Reemplazar
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRemove}
            >
              Quitar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={styles.dropzone}
          onClick={() => inputRef.current?.click()}
        >
          {accept === 'video' ? 'Subir video (.mp4, máx. 150MB)' : 'Subir imagen'}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_MAP[accept]}
        onChange={handleFileSelect}
        className={styles.hiddenInput}
      />

      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}