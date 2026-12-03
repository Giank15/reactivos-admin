'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconPlus, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useShelves, useDeleteShelf } from '@/hooks/useShelves';
import { Modal } from '@/components/ui/Modal';
import { FilterPanel } from '@/components/common/FilterPanel';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { Shelf } from '@/types/shelf.types';
import styles from '@/styles/ClientsPage.module.css';

export default function ShelvesPage() {
  const {
    shelves,
    shelfLoading,
    error,
    total,
    totalPages,
    page,
    setPage,
    search,
    setSearch,
  } = useShelves(10);

  const deleteMut = useDeleteShelf();

  const [toDelete, setToDelete] = useState<Shelf | null>(null);

  const handleDelete = async () => {
    if (!toDelete) return;
    await deleteMut.mutateAsync(toDelete._id);
    setToDelete(null);
  };

  const getBuildingName = (buildingId: Shelf['buildingId']): string => {
    if (typeof buildingId === 'string') return buildingId;
    return buildingId?.name || buildingId?._id || '—';
  };

  const getBuildingLocation = (buildingId: Shelf['buildingId']): string => {
    if (typeof buildingId === 'string') return '—';
    return buildingId?.location || '—';
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'shelves', action: 'read' }}>
      <div className={styles.page}>
        <FilterPanel
          isOpen={false}
          onToggle={() => { }}
          hasActiveFilters={Boolean(search)}
          onClear={() => setSearch('')}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Buscar estante..."
          actionButton={
            <Link
              href="/dashboard/shelves/new"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: '9999px' }}
            >
              <IconPlus size={14} stroke={1.5} style={{ marginRight: 6 }} />
              Nuevo estante
            </Link>
          }
        />

        <div className={`card ${styles.tableCard}`}>
          <ResponsiveTable className={styles.hideMobile}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center' }}>Nombre</th>
                  <th style={{ textAlign: 'center' }}>Descripción</th>
                  <th style={{ textAlign: 'center' }}>Instalación</th>
                  <th style={{ textAlign: 'center' }}>Ubicación</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                  <th style={{ width: '90px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {shelfLoading ? (
                  <tr>
                    <td colSpan={5}>
                      <div className={styles.loadingState}>
                        <span>Cargando...</span>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={5}>
                      <div className={styles.emptyState}>
                        <p style={{ color: 'var(--color-danger)' }}>{error}</p>
                      </div>
                    </td>
                  </tr>
                ) : shelves.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className={styles.emptyState}>
                        <p>No hay estantes registrados.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  shelves.map((org) => (
                    <tr key={org._id}>
                      <td>
                        <span className={`${styles.clientName} ${styles.wrapText}`}>{org.name}</span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '250px', textAlign: 'left' }}>
                        <span className={styles.wrapText}>
                          {org.description || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '150px', textAlign: 'left' }}>
                        {getBuildingName(org.buildingId)}
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '150px', textAlign: 'left' }}>
                        {getBuildingLocation(org.buildingId)}
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', textAlign: 'center' }}>
                        <span
                          className={`badge ${org.isActive ? 'badge-active' : 'badge-inactive'}`}
                        >
                          {org.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div
                          className={styles.actions}
                          style={{ justifyContent: 'flex-end' }}
                        >
                          <Link
                            href={`/dashboard/shelves/${org._id}/edit`}
                            className={styles.actionBtn}
                            title="Editar"
                          >
                            <EditIcon
                              sx={{
                                fontSize: 18,
                                color: 'var(--color-text-secondary)',
                              }}
                            />
                          </Link>
                          <button
                            className={`${styles.actionBtn} ${styles.actionDanger}`}
                            title="Eliminar"
                            onClick={() => setToDelete(org)}
                          >
                            <DeleteIcon sx={{ fontSize: 18 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </ResponsiveTable>

          <div className={styles.mobileCards}>
            {shelves.map((org) => (
              <div key={org._id} className={styles.qrCard}>
                <div className={styles.qrCardHeader}>
                  <span className={styles.clientName}>{org.name}</span>
                  <span
                    className={`badge ${org.isActive ? 'badge-active' : 'badge-inactive'}`}
                  >
                    {org.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className={styles.qrCardBody}>
                  <div className={styles.qrCardContent}>
                    <strong>Slug:</strong> {org.slug} ·{' '}
                    <strong>Instalación:</strong> {getBuildingName(org.buildingId)} ·{' '}
                    <strong>Ubicación:</strong> {getBuildingLocation(org.buildingId)} ·{' '}
                  </div>
                </div>
                <div className={styles.qrCardActions}>
                  <Link
                    href={`/dashboard/shelves/${org._id}/edit`}
                    className="btn btn-secondary btn-sm"
                  >
                    <EditIcon sx={{ fontSize: 16, marginRight: '6px' }} />
                    Editar
                  </Link>
                  <button
                    className="btn btn-primary btn-sm"
                    style={{
                      background: 'var(--color-danger)',
                      borderColor: 'var(--color-danger)',
                    }}
                    onClick={() => setToDelete(org)}
                  >
                    <DeleteIcon sx={{ fontSize: 16, marginRight: '6px' }} />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.pagination}>
            <span className={styles.pageInfo}>
              {shelves.length} de {total}
            </span>
            <div className={styles.pageButtons}>
              <button
                className={styles.pageBtn}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <IconChevronLeft size={16} stroke={1.5} />
              </button>
              <span className={styles.pageCurrent}>
                {page} / {totalPages}
              </span>
              <button
                className={styles.pageBtn}
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                <IconChevronRight size={16} stroke={1.5} />
              </button>
            </div>
          </div>
        </div>

        <Modal
          isOpen={!!toDelete}
          onClose={() => setToDelete(null)}
          title="Confirmar eliminación"
          maxWidth="400px"
        >
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <p>¿Eliminar estante?</p>
            {toDelete && (
              <p
                style={{ fontWeight: 600, color: 'var(--color-danger)' }}
              >
                {toDelete.name}
              </p>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
              }}
            >
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setToDelete(null)}
              >
                Cancelar
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{
                  background: 'var(--color-danger)',
                  borderColor: 'var(--color-danger)',
                }}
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
