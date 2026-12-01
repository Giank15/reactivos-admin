'use client';

import { useRef, useState } from 'react';
import { StorageApiService, UploadFolder } from '@/services/storage.service';
import { Skeleton } from '@/components/ui/Skeleton';
import styles from '@/styles/ui/FileUpload.module.css';

type FileKind = 'image' | 'video' | 'document';

interface FileUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder: UploadFolder;
  accept?: FileKind;
  label?: string;
}

const ACCEPT_MAP: Record<FileKind, string> = {
  image: 'image/jpeg,image/png,image/webp,image/gif',
  video: 'video/mp4,video/webm',
  document: 'application/pdf',
};

const MAX_SIZE_MB: Record<FileKind, number> = {
  image: 5,
  video: 150,
  document: 20,
};

const HINT_MAP: Record<FileKind, string> = {
  image: 'Subir imagen (jpg, png, webp, gif · máx. 5MB)',
  video: 'Subir video (.mp4, .webm · máx. 150MB)',
  document: 'Subir documento (.pdf · máx. 20MB)',
};

export function FileUpload({
  value,
  onChange,
  folder,
  accept = 'image',
  label,
}: FileUploadProps) {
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
      e.target.value = '';
    }
  };

  const handleRemove = () => {
    onChange('');
    setError(null);
  };

  const renderPreview = () => {
    if (accept === 'video') {
      return <video src={value} className={styles.previewMedia} controls />;
    }
    if (accept === 'image') {
      return <img src={value} alt="" className={styles.previewMedia} />;
    }
    // document: no usamos <embed>/<iframe> porque el backend envía
    // `Content-Disposition: attachment` → el navegador fuerza descarga
    // en lugar de renderizar inline. Un card con link es más honesto.
    return (
      <div className={styles.documentPreview}>
        <span className={styles.documentIcon} aria-hidden="true">📄</span>
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.documentLink}
        >
          Abrir documento
        </a>
      </div>
    );
  };

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}

      {uploading ? (
        <Skeleton height="120px" width="100%" borderRadius="8px" />
      ) : value ? (
        <div className={styles.preview}>
          {renderPreview()}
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
          {HINT_MAP[accept]}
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