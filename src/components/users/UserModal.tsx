'use client';

import { useState, useEffect } from 'react';
import { useI18n } from '@/providers/I18nProvider';
import { Modal } from '@/components/ui/Modal';
import { User, CreateUserDto, UpdateUserDto, UserRole } from '@/types/user.types';
import styles from '@/styles/UserModal.module.css';

interface UserModalProps {
    isOpen: boolean;
    onClose: () => void;
    userToEdit?: User | null;
    onSubmit: (data: CreateUserDto | UpdateUserDto) => Promise<void>;
}

export function UserModal({ isOpen, onClose, userToEdit, onSubmit }: UserModalProps) {
    const { t } = useI18n();
    const isEditing = !!userToEdit;

    // ... (rest of the state and handlers are below)
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'USER' as UserRole,
        isActive: true,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Sync form data when the modal opens or the selected user changes
    useEffect(() => {
        if (isOpen) {
            if (userToEdit) {
                setFormData({
                    firstName: userToEdit.firstName,
                    lastName: userToEdit.lastName,
                    email: userToEdit.email,
                    password: '', // Should be empty for editing
                    role: userToEdit.role,
                    isActive: userToEdit.isActive,
                });
            } else {
                setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    password: '',
                    role: 'USER',
                    isActive: true,
                });
            }
            setError(null);
        }
    }, [isOpen, userToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const roleValue = typeof formData.role === 'object' && formData.role !== null ? formData.role._id || formData.role.name : formData.role as string;
            
            if (isEditing) {
                // For updates, we omit email and password unless password is provided
                const payload: UpdateUserDto = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    role: roleValue,
                    isActive: formData.isActive,
                };
                await onSubmit(payload);
            } else {
                const payload: CreateUserDto = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    password: formData.password,
                    role: roleValue,
                };
                await onSubmit(payload);
            }
            onClose(); // Automatically close on success
        } catch (err: any) {
            setError(err.message || 'Error processing request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEditing ? t('users.editUser') : t('users.addUser')}
            maxWidth="500px"
        >
            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                        <label>{t('users.firstName')}</label>
                        <input
                            type="text"
                            name="firstName"
                            className="input"
                            value={formData.firstName}
                            onChange={handleChange}
                            placeholder={t('users.firstNamePlaceholder')}
                            required
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>{t('users.lastName')}</label>
                        <input
                            type="text"
                            name="lastName"
                            className="input"
                            value={formData.lastName}
                            onChange={handleChange}
                            placeholder={t('users.lastNamePlaceholder')}
                            required
                        />
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label>{t('users.email')}</label>
                    <input
                        type="email"
                        name="email"
                        className="input"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t('users.emailPlaceholder')}
                        required={!isEditing}
                        disabled={isEditing}
                    />
                </div>

                {!isEditing && (
                    <div className={styles.formGroup}>
                        <label>{t('users.password')}</label>
                        <input
                            type="password"
                            name="password"
                            className="input"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder={t('users.passwordPlaceholder')}
                            required={!isEditing}
                            minLength={6}
                        />
                    </div>
                )}

                <div className={styles.formGroup}>
                    <label>{t('users.role')}</label>
                    <select
                        name="role"
                        className="input"
                        value={typeof formData.role === 'object' && formData.role !== null ? formData.role.name || formData.role._id : formData.role as string}
                        onChange={handleChange}
                    >
                        <option value="USER">User</option>
                        <option value="EDITOR">Editor</option>
                        <option value="ADMIN">Admin</option>
                    </select>
                </div>

                {isEditing && (
                    <div className={styles.formGroup} style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                        <input
                            type="checkbox"
                            name="isActive"
                            id="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                        />
                        <label htmlFor="isActive" style={{ cursor: 'pointer' }}>
                            {t('users.active')}
                        </label>
                    </div>
                )}

                {error && <span className={styles.errorText}>{error}</span>}

                <div className={styles.actions}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={loading}>
                        {t('common.cancel')}
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                        {loading ? t('common.loading') : t('common.save')}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
