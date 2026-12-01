'use client';

import { useState, useEffect } from 'react';
import {
    Building,
    CreateBuildingDto,
    UpdateBuildingDto,
    BuildingType,
    BuildingEquipmentItem,
    BuildingSupplyItem,
    BuildingManagerRole
} from '@/types/building.types';
import { useManagers } from '@/hooks/useManagers';
import styles from '@/styles/EntityForm.module.css';
import { FileUpload } from '../ui/FileUpload';

interface BuildingFormProps {
    toEdit?: Building | null;
    submitLabel?: string;
    onSubmit: (data: CreateBuildingDto | UpdateBuildingDto) => Promise<void>;
    onCancel: () => void;
}

interface ManagerInputRow {
    managerId: string;
    role: BuildingManagerRole;
    managerName?: string;
    //managerWhatsappNumber?: string;
    //managerContactEmail?: string[];
}

interface BuildingFormState {
    slug: string;
    managers: ManagerInputRow[];
    type: BuildingType;
    name: string;
    location: string;
    shortDescription: string;
    description: string;
    equipments: BuildingEquipmentItem[];
    supplies: BuildingSupplyItem[];
    isActive: boolean;
}

const EMPTY: BuildingFormState = {
    slug: '',
    managers: [],
    type: 'Laboratorio',
    name: '',
    location: '',
    shortDescription: '',
    description: '',
    equipments: [],
    supplies: [],
    isActive: true,
};

export function BuildingForm({
    toEdit,
    submitLabel,
    onSubmit,
    onCancel,
}: BuildingFormProps) {
    const { managers: availableManagers, managerLoading: loadingManagers } = useManagers(1000);
    const [form, setForm] = useState(EMPTY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const normalizeString = (value: unknown) => {
            if (value === null || value === undefined) return undefined;
            const normalized = String(value).trim();
            if (!normalized || normalized === 'undefined' || normalized === 'null') return undefined;
            return normalized;
        };

        const resolveManagerId = (value: unknown) => {
            if (typeof value === 'string') return normalizeString(value);
            if (!value || typeof value !== 'object') return undefined;
            const obj = value as Record<string, unknown>;
            return normalizeString(obj._id || obj.id || obj.slug);
        };

        const extractManagerName = (value: unknown) => {
            if (!value || typeof value !== 'object') return undefined;
            const org = value as Record<string, unknown>;
            if (typeof org.name === 'string') return normalizeString(org.name);
            if (typeof org.name === 'object' && org.name !== null) {
                return normalizeString(
                    (org.name as any).es ||
                    (org.name as any).en ||
                    (org.name as any).title ||
                    (org.name as any).label ||
                    (org.name as any).value,
                );
            }
            return undefined;
        };

        if (toEdit) {
            setForm({
                slug: toEdit.slug,
                managers: (toEdit.managers || []).map((item) => {
                    const rawManager = item.managerId as any;
                    const rawManagerId = resolveManagerId(rawManager);

                    const matchedManager = availableManagers.find(
                        (org) =>
                            org._id === rawManagerId ||
                            org.slug === rawManagerId,
                    );

                    const resolvedManagerId = matchedManager?._id || rawManagerId || '';
                    const managerName = matchedManager?.name || extractManagerName(rawManager);

                    return {
                        managerId: resolvedManagerId,
                        role: item.role || 'responsable',
                        managerName,
                    };
                }),
                type: toEdit.type || 'Laboratorio',
                name: toEdit.name,
                location: toEdit.location || '',
                shortDescription: toEdit.shortDescription || '',
                description: toEdit.description || '',
                equipments: toEdit.equipments || [],
                supplies: toEdit.supplies || [],
                isActive: toEdit.isActive,
            });
        }
    }, [toEdit, availableManagers]);

    const getManagerLabel = (item: ManagerInputRow) => {
        const manager = availableManagers.find((org) => org._id === item.managerId);
        if (manager?.name) return manager.name;
        if (item.managerName) return item.managerName;
        return item.managerId || 'Encargad@ desconocid@';
    };

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) => {
        const { name, value, type } = e.target;
        setForm((p) => ({
            ...p,
            [name]:
                type === 'checkbox'
                    ? (e.target as HTMLInputElement).checked
                    : type === 'number'
                        ? Number(value)
                        : value,
        }));
    };

    // Funciones de managers
    const handleManagerChange = (
        index: number,
        field: keyof ManagerInputRow,
        value: string,
    ) => {
        setForm((prev) => {
            const managers = [...prev.managers];
            managers[index] = { ...managers[index], [field]: value } as ManagerInputRow;
            return { ...prev, managers };
        });
    };

    const handleAddManager = () => {
        setForm((prev) => ({
            ...prev,
            managers: [...prev.managers, { managerId: '', role: 'responsable' }],
        }));
    };

    const handleRemoveManager = (index: number) => {
        setForm((prev) => ({
            ...prev,
            managers: prev.managers.filter((_, i) => i !== index),
        }));
    };

    // Funciones de equipḿents
    const handleEquipmentChange = (
        index: number,
        field: keyof BuildingEquipmentItem,
        value: string,
    ) => {
        setForm((prev) => {
            const equipments = [...prev.equipments];
            equipments[index] = { ...equipments[index], [field]: value };
            return { ...prev, equipments };
        });
    };

    const handleAddEquipment = () => {
        setForm((prev) => ({
            ...prev,
            equipments: [...prev.equipments, { name: prev.name, description: '', capacitance: '', refImage: '', technicalSpec: '', type: 'Calentamiento y separación' }],
        }));
    };

    const handleRemoveEquipment = (index: number) => {
        setForm((prev) => ({
            ...prev,
            equipments: prev.equipments.filter((_, i) => i !== index),
        }));
    };

    // Funciones de supplies
    const handleSupplyChange = (
        index: number,
        field: keyof BuildingSupplyItem,
        value: string,
    ) => {
        setForm((prev) => {
            const supplies = [...prev.supplies];
            supplies[index] = { ...supplies[index], [field]: value };
            return { ...prev, supplies };
        });
    };

    const handleAddSupply = () => {
        setForm((prev) => ({
            ...prev,
            supplies: [...prev.supplies, { name: prev.name, description: '', amount: 0, refImage: '', type: 'Fungibles' }],
        }));
    };

    const handleRemoveSupply = (index: number) => {
        setForm((prev) => ({
            ...prev,
            supplies: prev.supplies.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Array con ObjectID
        const managers = form.managers
            .filter((item) => item.managerId)
            .map((item) => ({
                managerId: item.managerId,
                role: item.role,
            }));

        // Array estructurado
        const equipments = form.equipments.filter((item) =>
            item.name.trim() &&
            item.description?.trim() &&
            item.capacitance?.trim() &&
            item.refImage.trim() &&
            item.technicalSpec.trim() &&
            item.type
        );

        const supplies = form.supplies.filter((item) =>
            item.name.trim() &&
            item.description?.trim() &&
            item.amount &&
            item.refImage.trim() &&
            item.type
        );

        try {
            const payload: CreateBuildingDto = {
                managers: managers.length ? managers : undefined,
                type: form.type,
                name: form.name,
                location: form.location || undefined,
                shortDescription: form.shortDescription || undefined,
                description: form.description || undefined,
                equipments: equipments.length ? equipments : undefined,
                supplies: supplies.length ? supplies : undefined,
                isActive: form.isActive,
            };
            if (form.slug.trim()) payload.slug = form.slug.trim();
            await onSubmit(payload);
        } catch (err: any) {
            setError(err.message || 'Error al guardar');
            setLoading(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            {/* ── Información general ── */}
            <div className={styles.section}>Información general</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-name">Nombre*</label>
                <input
                    type="text"
                    id="building-name"
                    name="name"
                    className="input"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-shortDescription">Descripción corta</label>
                <input
                    type="text"
                    id="building-shortDescription"
                    name="shortDescription"
                    className="input"
                    value={form.shortDescription}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="building-type">Tipo</label>
                <select
                    id="building-type"
                    name="type"
                    className="input"
                    value={form.type}
                    onChange={handleChange}
                >
                    <option value="Laboratorio">Laboratorio</option>
                    <option value="Bodega">Bodega</option>
                </select>
            </div>

            <div className={styles.field}>
                <label htmlFor="Building-slug">Slug (opcional)</label>
                <input
                    type="text"
                    id="Building-slug"
                    name="slug"
                    className="input"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Se genera automáticamente"
                />
            </div>

            {/* ── Detalles de la Instalación ── */}
            <div className={styles.section}>Detalles de la Instalación</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-description">Descripción completa</label>
                <textarea
                    id="building-description"
                    name="description"
                    className="input"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-managers">Lista de Encargad@s</label>
                {form.managers.length === 0 && (
                    <div style={{ marginBottom: '12px', color: 'var(--color-text-tertiary)' }}>
                        Agrega encargad@s asignando rol.
                    </div>
                )}
                {form.managers.map((item, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 160px auto',
                            gap: '0.75rem',
                            alignItems: 'flex-end',
                            marginBottom: '0.75rem',
                        }}
                    >
                        <select
                            name={`manager-${index}-managerId`}
                            className="input"
                            value={item.managerId}
                            onChange={(e) => handleManagerChange(index, 'managerId', e.target.value)}
                            disabled={loadingManagers}
                        >
                            <option value="">Selecciona organización</option>
                            {item.managerId &&
                                !availableManagers.some((org) => org._id === item.managerId) && (
                                    <option value={item.managerId}>
                                        {getManagerLabel(item)}
                                    </option>
                                )}
                            {availableManagers.map((org) => (
                                <option key={org._id} value={org._id}>
                                    {org.name}
                                </option>
                            ))}
                        </select>
                        <select
                            name={`manager-${index}-role`}
                            className="input"
                            value={item.role}
                            onChange={(e) => handleManagerChange(index, 'role', e.target.value)}
                        >
                            <option value="responsable">Responsable</option>
                            <option value="pasante">Pasante</option>
                        </select>
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRemoveManager(index)}
                        >
                            Eliminar
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleAddManager}
                >
                    Agregar encargad@
                </button>
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-equipments">Equipo Técnico</label>
                {form.equipments.length === 0 && (
                    <div style={{ marginBottom: '12px', color: 'var(--color-text-tertiary)' }}>
                        Agrega filas para definir el nombre, la descripción, capacidad, imagen de referencia y las especificaciones técnicas.
                    </div>
                )}
                {form.equipments.map((item, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '150px 100px 110px 1fr 1fr auto',
                            gap: '0.75rem',
                            alignItems: 'flex-end',
                            marginBottom: '0.75rem',
                        }}
                    >
                        <select
                            name={`equipment-${index}-type`}
                            className="input"
                            value={item.type}
                            onChange={(e) => handleEquipmentChange(index, 'type', e.target.value)}
                        >
                            <option value="Medición y volumétricos">Medición y volumétricos</option>
                            <option value="Contención y mezcla">Contención y mezcla</option>
                            <option value="Soporte y sujeción">Soporte y sujeción</option>
                            <option value="Calentamiento y separación">Calentamiento y separación</option>
                            <option value="Seguridad y protección">Seguridad y protección</option>
                        </select>
                        <input
                            type="text"
                            name={`equipment-${index}-name`}
                            className="input"
                            placeholder="Nombre"
                            value={item.name}
                            required
                            onChange={(e) => handleEquipmentChange(index, 'name', e.target.value)}
                        />
                        <input
                            type="text"
                            name={`equipment-${index}-description`}
                            className="input"
                            placeholder="Descripción (opcional)"
                            value={item.description || ''}
                            onChange={(e) => handleEquipmentChange(index, 'description', e.target.value)}
                        />
                        <input
                            type="text"
                            name={`equipment-${index}-capacitance`}
                            className="input"
                            placeholder="Capacidad (opcional)"
                            value={item.capacitance || ''}
                            onChange={(e) => handleEquipmentChange(index, 'capacitance', e.target.value)}
                        />
                        <FileUpload
                            value={item.refImage}
                            onChange={(url) => handleEquipmentChange(index, 'refImage', url)}
                            folder="buildings"
                            accept="image"
                            label="Imagen referencial"
                        />
                        <FileUpload
                            value={item.technicalSpec}
                            onChange={(url) => handleEquipmentChange(index, 'technicalSpec', url)}
                            folder="buildings"
                            accept="document"
                            label="Ficha técnica (PDF)"
                        />
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRemoveEquipment(index)}
                        >
                            Eliminar
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleAddEquipment}
                >
                    Agregar fila
                </button>
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="building-supplies">Ínsumos y consumibles</label>
                {form.supplies.length === 0 && (
                    <div style={{ marginBottom: '12px', color: 'var(--color-text-tertiary)' }}>
                        Agrega filas para definir el tipo, nombre, la descripción, cantidad y imagen de referencia.
                    </div>
                )}
                {form.supplies.map((item, index) => (
                    <div
                        key={index}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '150px 100px 110px 1fr 1fr auto',
                            gap: '0.75rem',
                            alignItems: 'flex-end',
                            marginBottom: '0.75rem',
                        }}
                    >
                        <select
                            name={`supply-${index}-type`}
                            className="input"
                            value={item.type}
                            onChange={(e) => handleSupplyChange(index, 'type', e.target.value)}
                        >
                            <option value="Medición y volumétricos">Medición y volumétricos</option>
                            <option value="Contención y mezcla">Contención y mezcla</option>
                            <option value="Soporte y sujeción">Soporte y sujeción</option>
                            <option value="Calentamiento y separación">Calentamiento y separación</option>
                            <option value="Seguridad y protección">Seguridad y protección</option>
                        </select>
                        <input
                            type="text"
                            name={`supply-${index}-name`}
                            className="input"
                            placeholder="Nombre"
                            value={item.name}
                            required
                            onChange={(e) => handleSupplyChange(index, 'name', e.target.value)}
                        />
                        <input
                            type="text"
                            name={`supply-${index}-description`}
                            className="input"
                            placeholder="Descripción (opcional)"
                            value={item.description || ''}
                            onChange={(e) => handleSupplyChange(index, 'description', e.target.value)}
                        />
                        <input
                            type="number"
                            name={`supply-${index}-amount`}
                            className="input"
                            placeholder="Cantidad (opcional)"
                            value={item.amount || ''}
                            onChange={(e) => handleSupplyChange(index, 'amount', e.target.value)}
                        />
                        <FileUpload
                            value={item.refImage}
                            onChange={(url) => handleSupplyChange(index, 'refImage', url)}
                            folder="buildings"
                            accept="document"
                            label="Ficha técnica (PDF)"
                        />
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleRemoveSupply(index)}
                        >
                            Eliminar
                        </button>
                    </div>
                ))}
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleAddSupply}
                >
                    Agregar fila
                </button>
            </div>

            {/* ── Visibilidad ── */}
            <div className={styles.section}>Visibilidad</div>

            <div className={`${styles.field} ${styles.checkbox}`}>
                <input
                    type="checkbox"
                    name="isActive"
                    id="Building-active"
                    checked={form.isActive}
                    onChange={handleChange}
                />
                <label htmlFor="Building-active">Activo (visible en el sitio)</label>
            </div>

            {error && <span className={styles.errorText}>{error}</span>}

            <div className={styles.actions}>
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={loading}
                >
                    {loading ? 'Guardando...' : submitLabel || 'Guardar'}
                </button>
            </div>
        </form>
    );
}