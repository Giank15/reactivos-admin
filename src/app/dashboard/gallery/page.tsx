'use client';

import { useState } from 'react';
import { IconPlus, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useGallery, useCreateGalleryItem, useUpdateGalleryItem, useDeleteGalleryItem } from '@/hooks/useGallery';
import { Modal } from '@/components/ui/Modal';
import { MediaGrid } from '@/components/common/MediaGrid';
import { GalleryForm } from '@/components/gallery/GalleryForm';
import { FilterPanel } from '@/components/common/FilterPanel';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { Gallery, CreateGalleryDto, UpdateGalleryDto } from '@/types/gallery.types';
import pageStyles from '@/styles/ClientsPage.module.css';

export default function GalleryPage() {
  const { items, loading, error, page, setPage, totalPages, search, setSearch } = useGallery(20);
  const createMut = useCreateGalleryItem();
  const updateMut = useUpdateGalleryItem();
  const deleteMut = useDeleteGalleryItem();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Gallery | null>(null);
  const [viewing, setViewing] = useState<Gallery | null>(null);
  const [toDelete, setToDelete] = useState<Gallery | null>(null);

  const handleSubmit = async (data: CreateGalleryDto | UpdateGalleryDto) => {
    if (editing) {
      await updateMut.mutateAsync({ id: editing._id, data });
    } else {
      await createMut.mutateAsync(data as CreateGalleryDto);
    }
    setFormOpen(false);
    setEditing(null);
    setViewing(null);
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    await deleteMut.mutateAsync(toDelete._id);
    setToDelete(null);
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'gallery', action: 'read' }}>
      <div className={pageStyles.page}>
        <FilterPanel
          isOpen={false}
          onToggle={() => {}}
          hasActiveFilters={Boolean(search)}
          onClear={() => setSearch('')}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Buscar imagen..."
          actionButton={
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: '9999px' }}
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <IconPlus size={14} stroke={1.5} style={{ marginRight: 6 }} />
              Nueva imagen
            </button>
          }
        />

        {loading ? (
          <div>Cargando galería...</div>
        ) : error ? (
          <div>{error}</div>
        ) : items.length === 0 ? (
          <div>No hay imágenes registradas.</div>
        ) : (
          <>
            <MediaGrid
              items={items}
              onView={(item) => setViewing(item)}
              onDelete={(item) => setToDelete(item)}
            />

            <div className={pageStyles.pagination} style={{ marginTop: 16 }}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <IconChevronLeft size={16} />
              </button>
              <span>{page} / {totalPages}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          </>
        )}

        {/* Crear / Editar */}
        <Modal
          isOpen={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          title={editing ? 'Editar imagen' : 'Nueva imagen'}
          maxWidth="520px"
        >
          <GalleryForm
            toEdit={editing}
            submitLabel={editing ? 'Guardar cambios' : 'Crear'}
            onSubmit={handleSubmit}
            onCancel={() => {
              setFormOpen(false);
              setEditing(null);
            }}
          />
        </Modal>

        {/* Ver detalle */}
        <Modal
          isOpen={!!viewing}
          onClose={() => setViewing(null)}
          title={viewing?.name || 'Detalle'}
          maxWidth="600px"
        >
          {viewing && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <img
                src={viewing.image}
                alt={viewing.name}
                style={{ width: '100%', borderRadius: 8 }}
              />
              <p><strong>Etiqueta:</strong> {viewing.label}</p>
              {viewing.description && <p>{viewing.description}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditing(viewing);
                    setViewing(null);
                    setFormOpen(true);
                  }}
                >
                  Editar
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Eliminar */}
        <Modal
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          title="Confirmar eliminación"
          maxWidth="400px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p>¿Eliminar esta imagen?</p>
            {toDelete && <p style={{ fontWeight: 600 }}>{toDelete.name}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setToDelete(null)}>
                Cancelar
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                onClick={handleDelete}
                disabled={deleteMut.isPending}
              >
                {deleteMut.isPending ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </RoleGuard>
  );
}