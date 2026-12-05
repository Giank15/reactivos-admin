'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { IconPlus, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useReagents, useDeleteReagent } from '@/hooks/useReagents';
import { Modal } from '@/components/ui/Modal';
import { FilterPanel } from '@/components/common/FilterPanel';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { REAGENT_CLASSIFICATION_COLORS, REAGENT_CLASSIFICATION_LABELS } from '@/components/reagents/reagent-meta'
import { Reagent } from '@/types/reagent.types';
import styles from '@/styles/ClientsPage.module.css';

export default function ReagentsPage() {
  const {
    reagents,
    reagentLoading,
    error,
    total,
    totalPages,
    page,
    setPage,
    search,
    setSearch,
  } = useReagents(10);

  const deleteMut = useDeleteReagent();

  const [toDelete, setToDelete] = useState<Reagent | null>(null);

  const handleDelete = async () => {
    if (!toDelete) return;
    await deleteMut.mutateAsync(toDelete._id);
    setToDelete(null);
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'reagents', action: 'read' }}>
      <div className={styles.page}>
        <FilterPanel
          isOpen={false}
          onToggle={() => { }}
          hasActiveFilters={Boolean(search)}
          onClear={() => setSearch('')}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Buscar reactivo..."
          actionButton={
            <Link
              href="/dashboard/reagents/new"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: '9999px' }}
            >
              <IconPlus size={14} stroke={1.5} style={{ marginRight: 6 }} />
              Nuevo reactivo
            </Link>
          }
        />

        <div className={`card ${styles.tableCard}`}>
          <ResponsiveTable className={styles.hideMobile}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center' }}>Nombre</th>
                  <th style={{ textAlign: 'center' }}>Clasificación</th>
                  <th style={{ textAlign: 'center' }}>Descripción Corta</th>
                  <th style={{ textAlign: 'center' }}>Cantidad</th>
                  <th style={{ textAlign: 'center' }}>Fórmula</th>
                  <th style={{ textAlign: 'center' }}>Código</th>
                  <th style={{ textAlign: 'center' }}>Imagen</th>
                  <th style={{ textAlign: 'center' }}>Ficha técnica</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                  <th style={{ width: '90px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reagentLoading ? (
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
                ) : reagents.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className={styles.emptyState}>
                        <p>No hay reactivos registrados.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  reagents.map((org) => (
                    <tr key={org._id}>
                      <td>
                        <span className={`${styles.clientName} ${styles.wrapText}`}>{org.name}</span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '150px', textAlign: 'center', '--crono-color': REAGENT_CLASSIFICATION_COLORS[org.classification], } as CSSProperties}>
                        {REAGENT_CLASSIFICATION_LABELS[org.classification]}
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '250px', textAlign: 'left' }}>
                        <span className={styles.wrapText}>
                          {org.shortDescription || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '100px', textAlign: 'center' }}>
                        <span className={styles.wrapText}>
                          {org.totalAmount || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '100px', textAlign: 'center' }}>
                        <span className={styles.wrapText}>
                          {org.formula || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '100px', textAlign: 'center' }}>
                        <span className={styles.wrapText}>
                          {org.code || '—'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {org.refImage ? (
                          <a
                            href={org.refImage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', minWidth: 'auto' }}
                            title="Abrir imagen"
                          >
                            Ver
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {org.technicalSpec ? (
                          <a
                            href={org.technicalSpec}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', minWidth: 'auto' }}
                            title="Abrir documento"
                          >
                            Ver
                          </a>
                        ) : (
                          '—'
                        )}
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
                            href={`/dashboard/reagents/${org._id}/edit`}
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
            {reagents.map((org) => (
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
                    <strong>Fórmula:</strong> {org.formula || '—'} ·{' '}
                    <strong>Código:</strong> {org.code || '—'} ·{' '}
                  </div>
                </div>
                <div className={styles.qrCardActions}>
                  <Link
                    href={`/dashboard/reagents/${org._id}/edit`}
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
              {reagents.length} de {total}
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
            <p>¿Eliminar reactivo?</p>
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
