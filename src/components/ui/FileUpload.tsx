'use client';

import { useEffect, useRef, useState } from 'react';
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
  video: 100,
  document: 20,
};

const HINT_MAP: Record<FileKind, string> = {
  image: 'Subir imagen (jpg, png, webp, gif · máx. 5MB)',
  video: 'Subir video (.mp4, .webm · máx. 100MB)',
  document: 'Subir documento (.pdf · máx. 20MB)',
};

const MAX_CAMERA_DIMENSION = 1920;
const CAMERA_JPEG_QUALITY = 0.85;

async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_CAMERA_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('No se pudo procesar la imagen');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', CAMERA_JPEG_QUALITY),
  );
  if (!blob) throw new Error('No se pudo procesar la imagen');
  return new File([blob], `foto-${Date.now()}.jpg`, { type: 'image/jpeg' });
}

export function FileUpload({
  value,
  onChange,
  folder,
  accept = 'image',
  label,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [canUseCamera, setCanUseCamera] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Solo en dispositivos táctiles. Se decide en un efecto para no desajustar el SSR.
  useEffect(() => {
    setCanUseCamera(accept === 'image' && window.matchMedia('(pointer: coarse)').matches);
  }, [accept]);

  const handleFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    source: 'file' | 'camera' = 'file',
  ) => {
    const input = e.target;
    const selected = input.files?.[0];
    if (!selected) return;

    setError(null);
    setUploading(true);
    try {
      const file = source === 'camera' ? await compressImage(selected) : selected;

      const maxBytes = MAX_SIZE_MB[accept] * 1024 * 1024;
      if (file.size > maxBytes) {
        setError(`El archivo excede el máximo de ${MAX_SIZE_MB[accept]}MB`);
        return;
      }

      const url = await StorageApiService.upload(file, folder);
      onChange(url);
    } catch (err: any) {
      setError(err.message || 'Error al subir el archivo');
    } finally {
      setUploading(false);
      input.value = '';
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
            {canUseCamera && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => cameraRef.current?.click()}
              >
                Tomar foto
              </button>
            )}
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
        <>
          <button
            type="button"
            className={styles.dropzone}
            onClick={() => inputRef.current?.click()}
          >
            {HINT_MAP[accept]}
          </button>
          {canUseCamera && (
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${styles.cameraBtn}`}
              onClick={() => cameraRef.current?.click()}
            >
              Tomar foto
            </button>
          )}
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_MAP[accept]}
        onChange={(e) => handleFileSelect(e)}
        className={styles.hiddenInput}
      />

      {accept === 'image' && (
        <input
          ref={cameraRef}
          type="file"
          accept={ACCEPT_MAP.image}
          capture="environment"
          onChange={(e) => handleFileSelect(e, 'camera')}
          className={styles.hiddenInput}
        />
      )}

      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}