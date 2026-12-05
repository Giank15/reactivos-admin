'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { IconPlus, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTools, useDeleteTool } from '@/hooks/useTools';
import { Modal } from '@/components/ui/Modal';
import { FilterPanel } from '@/components/common/FilterPanel';
import { FilePreviewModal, type PreviewKind } from '@/components/ui/FilePreviewModal';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { TOOL_TYPE_COLORS, TOOL_MATERIAL_COLORS, TOOL_TYPE_LABELS, TOOL_MATERIAL_LABELS } from '@/components/tools/tool-meta'
import { Tool } from '@/types/tool.types';
import styles from '@/styles/ClientsPage.module.css';

export default function ToolsPage() {
  const {
    tools,
    toolLoading,
    error,
    total,
    totalPages,
    page,
    setPage,
    search,
    setSearch,
  } = useTools(10);

  const deleteMut = useDeleteTool();

  const [toDelete, setToDelete] = useState<Tool | null>(null);
  const [preview, setPreview] = useState<{ url: string; kind: PreviewKind; title: string } | null>(null);

  const handleDelete = async () => {
    if (!toDelete) return;
    await deleteMut.mutateAsync(toDelete._id);
    setToDelete(null);
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'tools', action: 'read' }}>
      <div className={styles.page}>
        <FilterPanel
          isOpen={false}
          onToggle={() => { }}
          hasActiveFilters={Boolean(search)}
          onClear={() => setSearch('')}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Buscar instrumento..."
          actionButton={
            <Link
              href="/dashboard/tools/new"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: '9999px' }}
            >
              <IconPlus size={14} stroke={1.5} style={{ marginRight: 6 }} />
              Nuevo instrumento
            </Link>
          }
        />

        <div className={`card ${styles.tableCard}`}>
          <ResponsiveTable className={styles.hideMobile}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center' }}>Nombre</th>
                  <th style={{ textAlign: 'center' }}>Tipo</th>
                  <th style={{ textAlign: 'center' }}>Material</th>
                  <th style={{ textAlign: 'center' }}>Descripción Corta</th>
                  <th style={{ textAlign: 'center' }}>Cantidad</th>
                  <th style={{ textAlign: 'center' }}>Modelo</th>
                  <th style={{ textAlign: 'center' }}>Capacidad</th>
                  <th style={{ textAlign: 'center' }}>Imagen</th>
                  <th style={{ textAlign: 'center' }}>Ficha técnica</th>
                  <th style={{ textAlign: 'center' }}>Estado</th>
                  <th style={{ width: '90px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {toolLoading ? (
                  <tr>
                    <td colSpan={11}>
                      <div className={styles.loadingState}>
                        <span>Cargando...</span>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={11}>
                      <div className={styles.emptyState}>
                        <p style={{ color: 'var(--color-danger)' }}>{error}</p>
                      </div>
                    </td>
                  </tr>
                ) : tools.length === 0 ? (
                  <tr>
                    <td colSpan={11}>
                      <div className={styles.emptyState}>
                        <p>No hay instrumentos registrados.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  tools.map((org) => (
                    <tr key={org._id}>
                      <td>
                        <span className={`${styles.clientName} ${styles.wrapText}`}>{org.name}</span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '150px', textAlign: 'center', '--crono-color': TOOL_TYPE_COLORS[org.type], } as CSSProperties}>
                        {TOOL_TYPE_LABELS[org.type]}
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '150px', textAlign: 'center', '--crono-color': TOOL_MATERIAL_COLORS[org.material], } as CSSProperties}>
                        {TOOL_MATERIAL_LABELS[org.material]}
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
                          {org.modelName || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-secondary)', maxWidth: '100px', textAlign: 'center' }}>
                        <span className={styles.wrapText}>
                          {org.capacitance || '—'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {org.refImage ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', minWidth: 'auto' }}
                            title="Abrir imagen"
                            onClick={() => setPreview({ url: org.refImage!, kind: 'image', title: org.name })}
                          >
                            Ver
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {org.technicalSpec ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', minWidth: 'auto' }}
                            title="Abrir documento"
                            onClick={() => setPreview({ url: org.technicalSpec!, kind: 'document', title: org.name })}
                          >
                            Ver
                          </button>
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
                            href={`/dashboard/tools/${org._id}/edit`}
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
            {tools.map((org) => (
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
                    <strong>Tipo:</strong> {org.type} ·{' '}
                    <strong>Material:</strong> {org.material} ·{' '}
                    <strong>Cantidad:</strong> {org.totalAmount || 0} ·{' '}
                    <strong>Modelo:</strong> {org.modelName || '—'} ·{' '}
                    <strong>Capacidad:</strong> {org.capacitance || '—'} ·{' '}
                    <strong>Imagen:</strong> {org.refImage ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 8px', minWidth: 'auto' }}
                        title="Abrir imagen"
                        onClick={() => setPreview({ url: org.refImage!, kind: 'image', title: org.name })}
                      >
                        Ver
                      </button>
                    ) : (
                      '—'
                    )} ·{' '}
                    <strong>Ficha técnica: </strong> {org.technicalSpec ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 8px', minWidth: 'auto' }}
                        title="Abrir documento"
                        onClick={() => setPreview({ url: org.technicalSpec!, kind: 'document', title: org.name })}
                      >
                        Ver
                      </button>
                    ) : (
                      '—'
                    )} ·{' '}
                  </div>
                </div>
                <div className={styles.qrCardActions}>
                  <Link
                    href={`/dashboard/tools/${org._id}/edit`}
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
              {tools.length} de {total}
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
            <p>¿Eliminar instrumento?</p>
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
        <FilePreviewModal
          url={preview?.url ?? null}
          kind={preview?.kind ?? 'image'}
          title={preview?.title ?? ''}
          onClose={() => setPreview(null)}
        />
      </div>
    </RoleGuard>
  );
}
