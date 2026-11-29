'use client';

import React, { useMemo, useState } from 'react';
import { useI18n } from '@/providers/I18nProvider';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/hooks/useUsers';
import { UserModal } from '@/components/users/UserModal';
import { Modal } from '@/components/ui/Modal';
import { User, CreateUserDto, UpdateUserDto } from '@/types/user.types';
import {
    IconSearch,
    IconUserPlus,
    IconChevronLeft,
    IconChevronRight,
} from '@tabler/icons-react';
import { Checkbox } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { formatDate, getRoleBadgeClass } from '@/lib/utils';
import { FilterPanel } from '@/components/common/FilterPanel';
import styles from '@/styles/ClientsPage.module.css';
import filterStyles from '@/styles/FilterPanel.module.css';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { ResponsiveTable } from '@/components/ui/ResponsiveTable';

export default function UsersPage() {
    const { t } = useI18n();

    const {
        users,
        loading,
        error,
        total,
        totalPages,
        page,
        setPage,
        search,
        setSearch,
        roleFilter,
        setRoleFilter,
        statusFilter,
        setStatusFilter,
        dateFromFilter,
        setDateFromFilter,
        dateToFilter,
        setDateToFilter,
        refresh,
    } = useUsers();

    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const createUserMutation = useCreateUser();
    const updateUserMutation = useUpdateUser();
    const deleteUserMutation = useDeleteUser();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [userToEdit, setUserToEdit] = useState<User | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const handleOpenCreate = () => {
        setUserToEdit(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (user: User) => {
        setUserToEdit(user);
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (data: CreateUserDto | UpdateUserDto) => {
        if (userToEdit) {
            await updateUserMutation.mutateAsync({ id: userToEdit._id, data: data as UpdateUserDto });
        } else {
            await createUserMutation.mutateAsync(data as CreateUserDto);
        }
    };

    const confirmDelete = (user: User) => {
        setUserToDelete(user);
        setIsDeleteModalOpen(true);
    };

    const clearFilters = () => {
        setSearch('');
        setRoleFilter('ALL');
        setStatusFilter('ALL');
        setDateFromFilter('');
        setDateToFilter('');
        setPage(1);
    };

    const hasActiveFilters = Boolean(search || roleFilter !== 'ALL' || statusFilter !== 'ALL' || dateFromFilter || dateToFilter);

    const handleDeleteUser = async () => {
        if (userToDelete) {
            await deleteUserMutation.mutateAsync(userToDelete._id);
            setIsDeleteModalOpen(false);
            setUserToDelete(null);
        }
    };

    const filtered = useMemo(() => {
        return users.filter((u) => {
            const matchesSearch =
                search === '' ||
                `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                u.email.toLowerCase().includes(search.toLowerCase());
            const matchesRole = roleFilter === 'ALL' || (typeof u.role === 'object' ? u.role?.name === roleFilter : u.role === roleFilter);

            let matchesStatus = true;
            if (statusFilter !== 'ALL') {
                matchesStatus = (statusFilter === 'ACTIVE' && u.isActive) || (statusFilter === 'INACTIVE' && !u.isActive);
            }

            let matchesDateFrom = true;
            if (dateFromFilter) {
                const userDate = new Date(u.createdAt);
                const fromDate = new Date(dateFromFilter);
                fromDate.setHours(0, 0, 0, 0);
                matchesDateFrom = userDate >= fromDate;
            }

            let matchesDateTo = true;
            if (dateToFilter) {
                const userDate = new Date(u.createdAt);
                const toDate = new Date(dateToFilter);
                toDate.setHours(23, 59, 59, 999);
                matchesDateTo = userDate <= toDate;
            }

            return matchesSearch && matchesRole && matchesStatus && matchesDateFrom && matchesDateTo;
        });
    }, [users, search, roleFilter, statusFilter, dateFromFilter, dateToFilter]);

    return (
        <RoleGuard requiredPermission={{ resource: 'users', action: 'read' }}>
            <div className={styles.page}>
                {/* Filters */}
                <FilterPanel
                    isOpen={isFiltersOpen}
                    onToggle={() => setIsFiltersOpen(!isFiltersOpen)}
                    hasActiveFilters={hasActiveFilters}
                    onClear={clearFilters}
                    searchValue={search}
                    onSearchChange={setSearch}
                    searchPlaceholder="Buscar nombre o correo..."
                    actionButton={
                        <button className="btn btn-primary btn-sm" style={{ borderRadius: '9999px' }} onClick={handleOpenCreate}>
                            <IconUserPlus size={14} stroke={1.5} style={{ marginRight: 6 }} />
                            {t('users.addUser')}
                        </button>
                    }
                >

                    <div className={filterStyles.filterGroup}>
                        <label>Rol de Acceso</label>
                        <select
                            className={filterStyles.filterSelect}
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="ALL">Todos los Roles</option>
                            <option value="ADMIN">Administrador</option>
                            <option value="EDITOR">Editor</option>
                            <option value="USER">Usuario Estándar</option>
                        </select>
                    </div>

                    <div className={filterStyles.filterGroup}>
                        <label>Estado de Cuenta</label>
                        <select
                            className={filterStyles.filterSelect}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="ALL">Todos los Estados</option>
                            <option value="ACTIVE">Activos</option>
                            <option value="INACTIVE">Inactivos</option>
                        </select>
                    </div>

                    <div className={filterStyles.filterGroup}>
                        <label>Fecha Registro (Desde)</label>
                        <input
                            type="date"
                            className={filterStyles.dateInput}
                            value={dateFromFilter}
                            onChange={(e) => setDateFromFilter(e.target.value)}
                        />
                    </div>

                    <div className={filterStyles.filterGroup}>
                        <label>Fecha Registro (Hasta)</label>
                        <input
                            type="date"
                            className={filterStyles.dateInput}
                            value={dateToFilter}
                            onChange={(e) => setDateToFilter(e.target.value)}
                        />
                    </div>
                </FilterPanel>

                {/* Table */}
                <div className={`card ${styles.tableCard}`}>
                    <ResponsiveTable className={styles.hideMobile}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th style={{ paddingRight: 0, width: '48px' }}>
                                        <Checkbox size="small" sx={{ color: 'var(--color-text-tertiary)' }} />
                                    </th>
                                    <th>{t('users.name')}</th>
                                    <th>{t('users.email')}</th>
                                    <th>{t('users.role')}</th>
                                    <th>{t('users.status')}</th>
                                    <th>{t('users.createdAt')}</th>
                                    <th style={{ width: '48px', textAlign: 'right' }}>{t('users.actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={7}>
                                            <div className={styles.loadingState}>
                                                <div className="waveLoader">
                                                    <div className="waveBar"></div>
                                                    <div className="waveBar"></div>
                                                    <div className="waveBar"></div>
                                                    <div className="waveBar"></div>
                                                    <div className="waveBar"></div>
                                                </div>
                                                <span>{t('common.loading')}...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={7}>
                                            <div className={styles.emptyState}>
                                                <p style={{ color: 'var(--color-danger)' }}>{error}</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={7}>
                                            <div className={styles.emptyState}>
                                                <p>{t('users.noResults')}</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((u) => (
                                        <tr key={u._id}>
                                            <td style={{ paddingRight: 0 }}>
                                                <Checkbox size="small" sx={{ color: 'var(--color-text-tertiary)' }} />
                                            </td>
                                            <td>
                                                <div className={styles.clientCell}>
                                                    <div className={styles.clientAvatar} style={{ background: '#f5f5f5', color: '#111827', border: '1px solid #e5e7eb' }}>
                                                        {u.firstName[0]}{u.lastName[0]}
                                                    </div>
                                                    <span className={styles.clientName}>{u.firstName} {u.lastName}</span>
                                                </div>
                                            </td>
                                            <td style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                                                {u.email}
                                            </td>
                                            <td>
                                                <span className={`badge ${getRoleBadgeClass(u.role)}`}>
                                                    {typeof u.role === 'object' ? u.role?.name : u.role}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${u.isActive ? 'badge-active' : 'badge-inactive'}`}>
                                                    {u.isActive ? t('users.active') : t('users.inactive')}
                                                </span>
                                            </td>
                                            <td className={styles.dateCell}>{formatDate(u.createdAt)}</td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div className={styles.actions} style={{ justifyContent: 'flex-end' }}>
                                                    <button className={styles.actionBtn} title={t('common.edit')} onClick={() => handleOpenEdit(u)}>
                                                        <EditIcon sx={{ fontSize: 18, color: 'var(--color-text-secondary)' }} />
                                                    </button>
                                                    <button className={`${styles.actionBtn} ${styles.actionDanger}`} title={t('common.delete')} onClick={() => confirmDelete(u)}>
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

                    {/* Mobile Cards View */}
                    <div className={styles.mobileCards}>
                        {filtered.map((u) => (
                            <div key={u._id} className={styles.qrCard}>
                                <div className={styles.qrCardHeader}>
                                    <div className={styles.clientCell}>
                                        <div className={styles.clientAvatar}>
                                            {u.firstName[0]}{u.lastName[0]}
                                        </div>
                                        <span className={styles.clientName}>{u.firstName} {u.lastName}</span>
                                    </div>
                                    <span className={`badge ${u.isActive ? 'badge-active' : 'badge-inactive'}`}>
                                        {u.isActive ? t('users.active') : t('users.inactive')}
                                    </span>
                                </div>
                                <div className={styles.qrCardBody}>
                                    <div className={styles.qrCardInfo}>
                                        <span>Email:</span>
                                    </div>
                                    <div className={styles.qrCardContent}>
                                        {u.email}
                                    </div>
                                    <div className={styles.qrCardInfo}>
                                        <span className={`badge ${getRoleBadgeClass(u.role)}`}>
                                            {typeof u.role === 'object' ? u.role?.name : u.role}
                                        </span>
                                        <span style={{ fontSize: 'var(--font-size-xs)', opacity: 0.7 }}>
                                            {formatDate(u.createdAt)}
                                        </span>
                                    </div>
                                </div>
                                <div className={styles.qrCardActions}>
                                    <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEdit(u)}>
                                        <EditIcon sx={{ fontSize: 16, marginRight: '6px' }} />
                                        {t('common.edit')}
                                    </button>
                                    <button className="btn btn-primary btn-sm" style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => confirmDelete(u)}>
                                        <DeleteIcon sx={{ fontSize: 16, marginRight: '6px' }} />
                                        {t('common.delete')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    <div className={styles.pagination}>
                        <span className={styles.pageInfo}>
                            {t('users.showing')} {filtered.length} {t('users.of')} {total}
                        </span>
                        <div className={styles.pageButtons}>
                            <button
                                className={styles.pageBtn}
                                disabled={page <= 1}
                                onClick={() => setPage(page - 1)}
                            >
                                <IconChevronLeft size={16} stroke={1.5} />
                            </button>
                            <span className={styles.pageCurrent}>{page} / {totalPages}</span>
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

                <UserModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    userToEdit={userToEdit}
                    onSubmit={handleFormSubmit}
                />

                <Modal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    title={t('common.confirm')}
                    maxWidth="400px"
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                        <p>{t('users.confirmDelete')}</p>
                        {userToDelete && (
                            <p style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-danger)' }}>
                                {userToDelete.firstName} {userToDelete.lastName} ({userToDelete.email})
                            </p>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setIsDeleteModalOpen(false)}>
                                {t('common.cancel')}
                            </button>
                            <button className="btn btn-primary btn-sm" style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={handleDeleteUser} disabled={deleteUserMutation.isPending}>
                                {deleteUserMutation.isPending ? t('common.loading') : t('common.delete')}
                            </button>
                        </div>
                    </div>
                </Modal>
            </div>
        </RoleGuard>
    );
}
