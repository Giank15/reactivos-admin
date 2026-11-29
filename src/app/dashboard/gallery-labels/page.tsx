'use client';

import { useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconPlus } from '@tabler/icons-react';
import {
  useGalleryLabels,
  useCreateGalleryLabel,
  useUpdateGalleryLabel,
  useDeleteGalleryLabel,
} from '@/hooks/useGalleryLabels';
import { Modal } from '@/components/ui/Modal';
import { FilterPanel } from '@/components/common/FilterPanel';
import { RoleGuard } from '@/components/auth/RoleGuard';
import {
  GalleryLabelItem,
  CreateGalleryLabelDto,
  UpdateGalleryLabelDto,
} from '@/types/gallery.types';
import { GalleryLabelForm } from '@/components/gallery-labels/GalleryLabelForm';
import pageStyles from '@/styles/ClientsPage.module.css';

export default function GalleryLabelsPage() {
  const { items, loading, error, page, setPage, totalPages, search, setSearch } =
    useGalleryLabels(20);
  const createMut = useCreateGalleryLabel();
  const updateMut = useUpdateGalleryLabel();
  const deleteMut = useDeleteGalleryLabel();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryLabelItem | null>(null);
  const [toDelete, setToDelete] = useState<GalleryLabelItem | null>(null);

  const handleSubmit = async (data: CreateGalleryLabelDto | UpdateGalleryLabelDto) => {
    if (editing) {
      await updateMut.mutateAsync({ id: editing._id, data });
    } else {
      await createMut.mutateAsync(data as CreateGalleryLabelDto);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    await deleteMut.mutateAsync(toDelete._id);
    setToDelete(null);
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'gallery-labels', action: 'read' }}>
      <div className={pageStyles.page}>
        <FilterPanel
          isOpen={false}
          onToggle={() => {}}
          hasActiveFilters={Boolean(search)}
          onClear={() => setSearch('')}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Buscar etiqueta..."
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
              Nueva etiqueta
            </button>
          }
        />

        {loading ? (
          <div>Cargando etiquetas...</div>
        ) : error ? (
          <div>{error}</div>
        ) : items.length === 0 ? (
          <div>No hay etiquetas registradas.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th align="left">Nombre</th>
                  <th align="left">Slug</th>
                  <th align="left">Color</th>
                  <th align="left">Orden</th>
                  <th align="left">Descripción</th>
                  <th align="right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.slug}</td>
                    <td>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: 999,
                            background: item.color,
                            border: '1px solid rgba(0,0,0,0.15)',
                          }}
                        />
                        {item.color}
                      </span>
                    </td>
                    <td>{item.order}</td>
                    <td>{item.description || '-'}</td>
                    <td align="right">
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditing(item);
                            setFormOpen(true);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                          onClick={() => setToDelete(item)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={pageStyles.pagination} style={{ marginTop: 16 }}>
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <IconChevronLeft size={16} />
              </button>
              <span>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        <Modal
          isOpen={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          title={editing ? 'Editar etiqueta' : 'Nueva etiqueta'}
          maxWidth="520px"
        >
          <GalleryLabelForm
            toEdit={editing}
            submitLabel={editing ? 'Guardar cambios' : 'Crear'}
            onSubmit={handleSubmit}
            onCancel={() => {
              setFormOpen(false);
              setEditing(null);
            }}
          />
        </Modal>

        <Modal
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          title="Confirmar eliminación"
          maxWidth="420px"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p>¿Eliminar esta etiqueta?</p>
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
