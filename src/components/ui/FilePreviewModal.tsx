'use client';

import { Modal } from '@/components/ui/Modal';

export type PreviewKind = 'image' | 'document' | 'video';

interface FilePreviewModalProps {
    url: string | null;
    kind: PreviewKind;
    title: string;
    onClose: () => void;
}

export function FilePreviewModal({ url, kind, title, onClose }: FilePreviewModalProps) {
    return (
        <Modal isOpen={!!url} onClose={onClose} title={title} maxWidth="900px">
            {url && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {kind === 'image' && (
                        <img
                            src={url}
                            alt={title}
                            style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain', margin: '0 auto' }}
                        />
                    )}
                    {kind === 'document' && (
                        <iframe src={url} title={title} style={{ width: '100%', height: '70vh', border: 0 }} />
                    )}
                    {kind === 'video' && (
                        <video src={url} controls style={{ width: '100%', maxHeight: '70vh' }} />
                    )}
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{ alignSelf: 'flex-end' }}
                    >
                        Abrir en pestaña nueva
                    </a>
                </div>
            )}
        </Modal>
    );
}