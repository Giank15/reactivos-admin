'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Role, ModulesCatalog } from '@/types/user.types';
import { RolesService } from '@/services/roles.service';
import { IconDeviceFloppy } from '@tabler/icons-react';
import styles from '@/styles/Roles.module.css';

interface RoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Role>) => Promise<void>;
  roleToEdit?: Role | null;
}

// Fallback si el catálogo del backend aún no cargó.
const FALLBACK_CATALOG: ModulesCatalog = {
  modules: [
    { id: 'users', label: 'Usuarios', description: 'Gestión de cuentas' },
    { id: 'roles', label: 'Roles y Permisos', description: 'Configuración de roles' },
    { id: 'clients', label: 'Clientes', description: 'Empresas y clientes' },
    { id: 'qrcodes', label: 'Códigos QR', description: 'Generación de QR' },
    { id: 'subscriptions', label: 'Suscripciones y Email', description: 'Campañas y suscriptores' },
  ],
  actions: [
    { id: 'create', label: 'Crear' },
    { id: 'read', label: 'Ver' },
    { id: 'update', label: 'Editar' },
    { id: 'delete', label: 'Eliminar' },
  ],
};

export function RoleModal({ isOpen, onClose, onSubmit, roleToEdit }: RoleModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [catalog, setCatalog] = useState<ModulesCatalog>(FALLBACK_CATALOG);

  const isSystemRole = !!roleToEdit?.isSystem;

  // Carga el catálogo de módulos del backend (una sola vez al abrir).
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    RolesService.getModulesCatalog()
      .then((c) => {
        if (!cancelled && c?.modules?.length) setCatalog(c);
      })
      .catch(() => {
        /* se mantiene el fallback */
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (roleToEdit) {
      setName(roleToEdit.name);
      setDescription(roleToEdit.description || '');
      const perms: Record<string, string[]> = {};
      roleToEdit.permissions.forEach((p) => {
        perms[p.resource] = [...p.actions];
      });
      setPermissions(perms);
    } else {
      setName('');
      setDescription('');
      setPermissions({});
    }
  }, [isOpen, roleToEdit]);

  // Matriz blindada: si el catálogo del backend llega vacío por cualquier
  // motivo, se usa el fallback para que SIEMPRE se vean los módulos.
  const modules =
    catalog.modules.length > 0 ? catalog.modules : FALLBACK_CATALOG.modules;
  const catalogActions =
    catalog.actions.length > 0 ? catalog.actions : FALLBACK_CATALOG.actions;
  const actionIds = catalogActions.map((a) => a.id);

  const totalGranted = useMemo(
    () => Object.values(permissions).reduce((sum, a) => sum + a.length, 0),
    [permissions],
  );

  if (!isOpen) return null;

  const hasPerm = (moduleId: string, action: string) =>
    (permissions[moduleId] || []).includes(action);

  const togglePerm = (moduleId: string, action: string) => {
    setPermissions((prev) => {
      const current = prev[moduleId] || [];
      const next = current.includes(action)
        ? current.filter((a) => a !== action)
        : [...current, action];
      return { ...prev, [moduleId]: next };
    });
  };

  const toggleRow = (moduleId: string) => {
    setPermissions((prev) => {
      const current = prev[moduleId] || [];
      const allOn = current.length === actionIds.length;
      return { ...prev, [moduleId]: allOn ? [] : [...actionIds] };
    });
  };

  const toggleColumn = (action: string) => {
    setPermissions((prev) => {
      const allOn = modules.every((m) =>
        (prev[m.id] || []).includes(action),
      );
      const next = { ...prev };
      modules.forEach((m) => {
        const current = next[m.id] || [];
        if (allOn) {
          next[m.id] = current.filter((a) => a !== action);
        } else if (!current.includes(action)) {
          next[m.id] = [...current, action];
        }
      });
      return next;
    });
  };

  const applyPreset = (preset: 'full' | 'readonly' | 'none') => {
    const next: Record<string, string[]> = {};
    modules.forEach((m) => {
      if (preset === 'full') next[m.id] = [...actionIds];
      else if (preset === 'readonly') next[m.id] = ['read'];
      else next[m.id] = [];
    });
    setPermissions(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payloadPermissions = Object.entries(permissions)
        .filter(([, actions]) => actions.length > 0)
        .map(([resource, actions]) => ({ resource, actions }));

      await onSubmit({
        name: name.toUpperCase().trim(),
        description,
        permissions: payloadPermissions,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  // grid: módulo + N columnas de acción
  const gridTemplate = `minmax(180px, 1.4fr) repeat(${actionIds.length}, 1fr)`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={roleToEdit ? 'Editar Rol' : 'Crear Nuevo Rol'}
      maxWidth="760px"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label htmlFor="role-name">Nombre del Rol *</label>
            <input
              id="role-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. MODERADOR"
              disabled={isSystemRole}
              style={{ textTransform: 'uppercase' }}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="role-desc">Descripción</label>
            <input
              id="role-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="¿Para qué sirve este rol?"
            />
          </div>
        </div>

        <div>
          <div className={styles.sectionHead}>
            <div>
              <h4 className={styles.sectionTitle}>Permisos por módulo</h4>
              <p className={styles.sectionHint}>
                Marca qué puede hacer este rol en cada módulo del sistema.
              </p>
            </div>
            <div className={styles.presetBtns}>
              <button type="button" className={styles.presetBtn} onClick={() => applyPreset('full')}>
                Acceso total
              </button>
              <button type="button" className={styles.presetBtn} onClick={() => applyPreset('readonly')}>
                Solo lectura
              </button>
              <button type="button" className={styles.presetBtn} onClick={() => applyPreset('none')}>
                Limpiar
              </button>
            </div>
          </div>

          <div className={styles.matrix} style={{ marginTop: '12px' }}>
            {/* header */}
            <div
              className={`${styles.matrixRow} ${styles.matrixHead}`}
              style={{ gridTemplateColumns: gridTemplate }}
            >
              <div className={styles.cellHeadModule}>Módulo</div>
              {catalogActions.map((a) => (
                <div key={a.id} className={styles.cellAction}>
                  <button
                    type="button"
                    className={styles.colToggle}
                    onClick={() => toggleColumn(a.id)}
                    title={`Activar/desactivar "${a.label}" en todos los módulos`}
                  >
                    {a.label}
                  </button>
                </div>
              ))}
            </div>

            {/* body */}
            {modules.map((mod) => {
              const rowActions = permissions[mod.id] || [];
              const allOn = rowActions.length === actionIds.length;
              return (
                <div
                  key={mod.id}
                  className={`${styles.matrixRow} ${styles.matrixBodyRow}`}
                  style={{ gridTemplateColumns: gridTemplate }}
                >
                  <div className={styles.cellModule}>
                    <span className={styles.cellModuleName}>{mod.label}</span>
                    <span className={styles.cellModuleDesc}>{mod.description}</span>
                    <button
                      type="button"
                      className={styles.rowToggle}
                      onClick={() => toggleRow(mod.id)}
                    >
                      {allOn ? 'Quitar todo' : 'Seleccionar todo'}
                    </button>
                  </div>
                  {actionIds.map((action) => (
                    <div key={action} className={styles.cellAction}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={hasPerm(mod.id, action)}
                        onChange={() => togglePerm(mod.id, action)}
                        aria-label={`${mod.label} - ${action}`}
                      />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.modalFooter}>
          <span className={styles.footerInfo}>
            <strong>{totalGranted}</strong> permiso(s) seleccionado(s)
          </span>
          <div className={styles.footerBtns}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
              style={{ borderRadius: '9999px' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                borderRadius: '9999px',
              }}
            >
              <IconDeviceFloppy size={18} />
              {isSubmitting ? 'Guardando...' : 'Guardar Rol'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
