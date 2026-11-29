'use client';

import React, { useState, useEffect } from 'react';
import { RolesService } from '@/services/roles.service';
import { Role } from '@/types/user.types';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { RoleModal } from '@/components/roles/RoleModal';
import { IconEdit, IconTrash, IconUsers } from '@tabler/icons-react';
import { getRoleBadgeClass } from '@/lib/utils';
import styles from '@/styles/Roles.module.css';

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<Role | null>(null);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      setLoading(true);
      setError('');
      const data: any = await RolesService.getRoles();
      const rolesArray: Role[] = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data)
          ? data
          : [];
      setRoles(rolesArray);
    } catch (err: any) {
      setError('Error al cargar los roles. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setRoleToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (role: Role) => {
    setRoleToEdit(role);
    setIsModalOpen(true);
  };

  const handleDelete = async (role: Role) => {
    if (role.isSystem) {
      alert('Los roles de sistema no se pueden eliminar.');
      return;
    }
    if ((role.userCount ?? 0) > 0) {
      alert(
        `No se puede eliminar "${role.name}": tiene ${role.userCount} usuario(s) asignado(s). Reasígnalos primero.`,
      );
      return;
    }
    if (!confirm(`¿Eliminar el rol ${role.name}? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      await RolesService.deleteRole(role._id);
      loadRoles();
    } catch (err: any) {
      alert('No se pudo eliminar el rol. ' + (err.message || ''));
    }
  };

  const handleSubmit = async (data: Partial<Role>) => {
    try {
      if (roleToEdit) {
        await RolesService.updateRole(roleToEdit._id, data);
      } else {
        await RolesService.createRole(data);
      }
      loadRoles();
    } catch (err: any) {
      alert('Error al guardar: ' + (err.message || 'Verifica los datos.'));
      throw err;
    }
  };

  const renderPermSummary = (role: Role) => {
    if (role.name === 'ADMIN') {
      return <span className={styles.permChipFull}>Acceso total</span>;
    }
    if (!role.permissions || role.permissions.length === 0) {
      return <span className={styles.permEmpty}>Sin permisos asignados</span>;
    }
    return role.permissions.map((p) => (
      <span key={p.resource} className={styles.permChip}>
        {p.resource} · {p.actions.length}
      </span>
    ));
  };

  return (
    <RoleGuard requiredPermission={{ resource: 'roles', action: 'read' }}>
      <div className={styles.page}>
        <div className={styles.header}>
          <div className={styles.titleSection}>
            <h1>Roles y Permisos</h1>
            <p>Define qué puede ver y hacer cada tipo de usuario en el sistema</p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleCreate}
            style={{ borderRadius: '9999px' }}
          >
            Crear Rol
          </button>
        </div>

        {error && (
          <div className={styles.errorBanner}>
            <span>{error}</span>
            <button type="button" onClick={() => setError('')}>×</button>
          </div>
        )}

        <div className={styles.grid}>
          {loading ? (
            [...Array(3)].map((_, i) => <div key={i} className={styles.skeletonCard} />)
          ) : roles.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No hay roles registrados todavía.</p>
            </div>
          ) : (
            roles.map((role) => {
              const canDelete = !role.isSystem && (role.userCount ?? 0) === 0;
              return (
                <div key={role._id} className={styles.roleCard}>
                  <div className={styles.cardTop}>
                    <span
                      className={`badge ${getRoleBadgeClass(role.name)} ${styles.roleBadge}`}
                    >
                      {role.name}
                    </span>
                    {role.isSystem ? (
                      <span className={styles.systemTag}>Sistema</span>
                    ) : (
                      <span className={styles.customTag}>Personalizado</span>
                    )}
                  </div>

                  <p className={styles.roleDesc}>
                    {role.description || 'Sin descripción.'}
                  </p>

                  <div className={styles.statsRow}>
                    <div className={styles.statItem}>
                      <span className={styles.statValue}>{role.userCount ?? 0}</span>
                      <span className={styles.statLabel}>Usuarios</span>
                    </div>
                    <div className={styles.statItem}>
                      <span className={styles.statValue}>
                        {role.name === 'ADMIN' ? '∞' : role.permissions?.length ?? 0}
                      </span>
                      <span className={styles.statLabel}>Módulos</span>
                    </div>
                  </div>

                  <div className={styles.permChips}>{renderPermSummary(role)}</div>

                  <div className={styles.cardActions}>
                    <button
                      type="button"
                      className={styles.cardBtn}
                      onClick={() => handleEdit(role)}
                    >
                      <IconEdit size={16} stroke={1.5} />
                      Editar
                    </button>
                    <button
                      type="button"
                      className={`${styles.cardBtn} ${styles.cardBtnDanger}`}
                      onClick={() => handleDelete(role)}
                      disabled={!canDelete}
                      title={
                        role.isSystem
                          ? 'Los roles de sistema no se eliminan'
                          : (role.userCount ?? 0) > 0
                            ? 'Tiene usuarios asignados'
                            : 'Eliminar rol'
                      }
                    >
                      {role.isSystem ? (
                        <IconUsers size={16} stroke={1.5} />
                      ) : (
                        <IconTrash size={16} stroke={1.5} />
                      )}
                      {role.isSystem ? 'Protegido' : 'Eliminar'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <RoleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          roleToEdit={roleToEdit}
        />
      </div>
    </RoleGuard>
  );
}
