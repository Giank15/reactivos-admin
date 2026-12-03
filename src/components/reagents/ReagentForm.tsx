'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
    Reagent,
    CreateReagentDto,
    UpdateReagentDto,
    ReagentClassification,
} from '@/types/reagent.types';
import { useBuildings } from '@/hooks/useBuildings';
import { useShelves, useShelvesByBuilding } from '@/hooks/useShelves';
import { StorageApiService } from '@/services/storage.service';
import styles from '@/styles/EntityForm.module.css';
import { FileUpload } from '../ui/FileUpload';
import { Building } from '@/types/building.types';

interface ReagentFormProps {
    toEdit?: Reagent | null;
    submitLabel?: string;
    onSubmit: (data: CreateReagentDto | UpdateReagentDto) => Promise<void>;
    onCancel: () => void;
}

interface BuildingInputRow {
    buildingId: string;
    amount?: number;
    shelfIds: string[];
    buildingName?: string;
    shelfDetails?: Array<{ _id: string; name: string }>;
}

interface ReagentFormState {
    slug: string;
    buildings: BuildingInputRow[];
    name: string;
    classification: ReagentClassification;
    code: string;
    formula: string;
    totalAmount: number;
    shortDescription: string;
    description: string;
    refImage: string;
    technicalSpec: string;
    isActive: boolean;
}

const EMPTY: ReagentFormState = {
    slug: '',
    buildings: [],
    name: '',
    classification: 'acidos',
    code: '',
    formula: '',
    totalAmount: 0,
    shortDescription: '',
    description: '',
    refImage: '',
    technicalSpec: '',
    isActive: true,
};

// ── Subcomponente para las filas de edificios ──
interface BuildingRowProps {
    item: BuildingInputRow;
    index: number;
    availableBuildings: Building[];
    loadingBuildings: boolean;
    onChange: (index: number, field: keyof BuildingInputRow, value: any) => void;
    onRemove: (index: number) => void;
}

function BuildingRow({
    item,
    index,
    availableBuildings,
    loadingBuildings,
    onChange,
    onRemove,
}: BuildingRowProps) {
    const { data: shelves = [], isLoading: loadingShelves } =
        useShelvesByBuilding(item.buildingId);

    const getBuildingLabel = () => {
        const b = availableBuildings.find((x) => x._id === item.buildingId);
        if (b?.name) return b.location ? `${b.name} — ${b.location}` : b.name;
        if (item.buildingName) return item.buildingName;
        return item.buildingId || 'Edificio desconocido';
    };

    const getShelfLabel = (shelfId: string) => {
        const fromCatalog = shelves.find((s) => s._id === shelfId);
        if (fromCatalog?.name) return fromCatalog.name;
        const fromEdit = item.shelfDetails?.find((s) => s._id === shelfId);
        if (fromEdit?.name) return fromEdit.name;
        return shelfId;
    };

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: '1fr 100px 1fr auto',
                gap: '0.75rem',
                alignItems: 'flex-end',
                marginBottom: '0.75rem',
            }}
        >
            <select
                className="input"
                value={item.buildingId}
                onChange={(e) => onChange(index, 'buildingId', e.target.value)}
                disabled={loadingBuildings}
            >
                <option value="">— Selecciona un edificio —</option>
                {item.buildingId &&
                    !availableBuildings.some((b) => b._id === item.buildingId) && (
                        <option value={item.buildingId}>{getBuildingLabel()}</option>
                    )}
                {availableBuildings.map((b) => (
                    <option key={b._id} value={b._id}>
                        {b.name}{b.location ? ` — ${b.location}` : ''}
                    </option>
                ))}
            </select>

            <input
                type="number"
                className="input"
                placeholder="Cant."
                min={0}
                value={item.amount ?? 0}
                onChange={(e) => onChange(index, 'amount', Number(e.target.value))}
            />

            <select
                multiple
                className="input"
                value={item.shelfIds}
                onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions).map((o) => o.value);
                    onChange(index, 'shelfIds', selected);
                }}
                disabled={!item.buildingId || loadingShelves}
                size={Math.max(3, Math.min(shelves.length, 5))}
            >
                {item.shelfIds
                    .filter((id) => !shelves.some((s) => s._id === id))
                    .map((id) => (
                        <option key={id} value={id}>
                            {getShelfLabel(id)} (no disponible)
                        </option>
                    ))}
                {shelves.map((s) => (
                    <option key={s._id} value={s._id}>
                        {s.name}
                    </option>
                ))}
            </select>

            <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRemove(index)}
            >
                Eliminar
            </button>
        </div>
    );
}

// ── Componente Principal ──
export function ReagentForm({
    toEdit,
    submitLabel,
    onSubmit,
    onCancel,
}: ReagentFormProps) {
    const { buildings: availableBuildings, buildingLoading: loadingBuildings } = useBuildings(1000);
    const [form, setForm] = useState<ReagentFormState>(EMPTY);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // ── Lógica de limpieza de archivos huérfanos ──
    const uploadedRef = useRef<Set<string>>(new Set());
    const pendingKeepRef = useRef<Set<string>>(new Set());

    const releaseUpload = (url?: string) => {
        if (!url || !uploadedRef.current.has(url)) return;
        uploadedRef.current.delete(url);
        StorageApiService.delete(url).catch((err) =>
            console.error('No se pudo borrar el archivo', url, err),
        );
    };

    const discardOrphans = useCallback(async () => {
        const keep = pendingKeepRef.current;
        const orphans = [...uploadedRef.current].filter((u) => !keep.has(u));
        uploadedRef.current.clear();
        await Promise.allSettled(orphans.map((u) => StorageApiService.delete(u)));
    }, []);

    useEffect(() => {
        return () => { void discardOrphans(); };
    }, [discardOrphans]);

    const handleCancel = async () => {
        await discardOrphans();
        onCancel();
    };

    // ── Cargar datos para edición ──
    useEffect(() => {
        const normalizeString = (value: unknown) => {
            if (value === null || value === undefined) return undefined;
            const s = String(value).trim();
            if (!s || s === 'undefined' || s === 'null') return undefined;
            return s;
        };

        if (!toEdit) {
            setForm(EMPTY);
            return;
        }

        const buildings = (toEdit.buildings || []).map((item): BuildingInputRow => {
            const rawBuilding = item.buildingId as unknown;
            let resolvedBuildingId = '';
            let buildingName: string | undefined;

            if (typeof rawBuilding === 'string') {
                resolvedBuildingId = normalizeString(rawBuilding) ?? '';
            } else if (rawBuilding && typeof rawBuilding === 'object') {
                const b = rawBuilding as Record<string, unknown>;
                resolvedBuildingId = normalizeString(b._id) ?? normalizeString(b.slug) ?? '';
                buildingName = normalizeString(b.name);
            }

            const rawShelves = (item.shelfIds ?? []) as unknown[];
            const shelfIds: string[] = [];
            const shelfDetails: Array<{ _id: string; name: string }> = [];

            for (const s of rawShelves) {
                if (typeof s === 'string') {
                    const id = normalizeString(s);
                    if (id) shelfIds.push(id);
                } else if (s && typeof s === 'object') {
                    const obj = s as Record<string, unknown>;
                    const id = normalizeString(obj._id);
                    if (id) {
                        shelfIds.push(id);
                        shelfDetails.push({ _id: id, name: normalizeString(obj.name) ?? '' });
                    }
                }
            }

            return {
                buildingId: resolvedBuildingId,
                amount: item.amount ?? 0,
                shelfIds,
                buildingName,
                shelfDetails: shelfDetails.length ? shelfDetails : undefined,
            };
        });

        setForm({
            slug: toEdit.slug,
            buildings,
            name: toEdit.name,
            classification: toEdit.classification,
            code: toEdit.code || '',
            formula: toEdit.formula || '',
            totalAmount: toEdit.totalAmount ?? 0,
            shortDescription: toEdit.shortDescription || '',
            description: toEdit.description || '',
            refImage: toEdit.refImage || '',
            technicalSpec: toEdit.technicalSpec || '',
            isActive: toEdit.isActive,
        });
    }, [toEdit]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
        const { name, value, type } = e.target;
        setForm((p) => ({
            ...p,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : type === 'number' ? Number(value) : value,
        }));
    };

    // ── Manejo de archivos (Imagen y PDF) ──
    const handleFileChange = (
        field: 'refImage' | 'technicalSpec',
        url: string,
    ) => {
        const previous = form[field];

        // Reemplazar o quitar: si el anterior se subió en esta sesión, nunca se guardó.
        if (previous && previous !== url) releaseUpload(previous);
        if (url) uploadedRef.current.add(url);

        setForm((p) => ({ ...p, [field]: url }));
    };

    // ── Manejo de la lista de buildings ──
    const handleBuildingChange = (index: number, field: keyof BuildingInputRow, value: any) => {
        setForm((prev) => {
            const buildings = [...prev.buildings];
            const current = buildings[index];

            if (field === 'buildingId' && current.buildingId !== value) {
                buildings[index] = { ...current, buildingId: value, shelfIds: [], buildingName: undefined, shelfDetails: undefined };
            } else {
                buildings[index] = { ...current, [field]: value };
            }
            return { ...prev, buildings };
        });
    };

    const handleRemoveBuilding = (index: number) => {
        setForm((prev) => ({
            ...prev,
            buildings: prev.buildings.filter((_, i) => i !== index),
        }));
    };

    const handleAddBuilding = () => {
        setForm((prev) => ({
            ...prev,
            buildings: [...prev.buildings, { buildingId: '', amount: 0, shelfIds: [] }],
        }));
    };

    // ── Submit ──
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const buildings = form.buildings
            .filter((b) => b.buildingId)
            .map((b) => ({
                buildingId: b.buildingId,
                amount: b.amount ?? 0,
                shelfIds: b.shelfIds ?? [],
            }));

        try {
            const payload: CreateReagentDto = {
                buildings: buildings.length ? buildings : undefined,
                name: form.name,
                classification: form.classification,
                code: form.code,
                formula: form.formula,
                totalAmount: form.totalAmount,
                shortDescription: form.shortDescription || undefined,
                description: form.description || undefined,
                refImage: form.refImage || undefined,
                technicalSpec: form.technicalSpec || undefined,
                isActive: form.isActive,
            };
            if (form.slug.trim()) payload.slug = form.slug.trim();

            // Registrar qué archivos se van a guardar ANTES del await.
            // Si el modal se desmonta durante el guardado, no se borrarán.
            const keepUrls = new Set<string>();
            if (payload.refImage) keepUrls.add(payload.refImage);
            if (payload.technicalSpec) keepUrls.add(payload.technicalSpec);
            pendingKeepRef.current = keepUrls;

            await onSubmit(payload);
            await discardOrphans();
        } catch (err: any) {
            pendingKeepRef.current = new Set(); // El guardado falló: nada está a salvo.
            setError(err.message || 'Error al guardar');
            setLoading(false);
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            {/* ── Información general ── */}
            <div className={styles.section}>Información general</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="reagent-name">Nombre*</label>
                <input
                    type="text"
                    id="Reagent-name"
                    name="name"
                    className="input"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="reagent-shortDescription">Descripción corta</label>
                <input
                    type="text"
                    id="reagent-shortDescription"
                    name="shortDescription"
                    className="input"
                    value={form.shortDescription}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="reagent-classification">Clasificación</label>
                <select
                    id="Reagent-classification"
                    name="classification"
                    className="input"
                    value={form.classification}
                    onChange={handleChange}
                >
                    <option value="acidos">Ácidos (Inorgánicos y Orgánicos)</option>
                    <option value="oxidantes">Oxidantes (y Peróxidos-Nitratos)</option>
                    <option value="cancerigenosToxicosInflamables">Cancerígenos - Tóxicos - Inflamables</option>
                    <option value="sales">Sales (Inorgánicas y Orgánicas)</option>
                    <option value="sulfatosSulfitos">Sulfatos y Sulfitos</option>
                    <option value="basesOxidosMetales">Bases, Óxidos y Metales (Inorgánicos)</option>
                    <option value="solidosOrganicosColorantesInertes">Sólidos Orgánicos, Colorantes e Inertes</option>
                </select>
            </div>

            <div className={styles.field}>
                <label htmlFor="Reagent-slug">Slug (opcional)</label>
                <input
                    type="text"
                    id="Reagent-slug"
                    name="slug"
                    className="input"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="Se genera automáticamente"
                />
            </div>

            {/* ── Detalles del reactivo ── */}
            <div className={styles.section}>Detalles del reactivo</div>

            <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="reagent-description">Descripción completa</label>
                <textarea
                    id="reagent-description"
                    name="description"
                    className="input"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                />
            </div>

            <div className={`${styles.field}`}>
                <label htmlFor="reagent-code">Código</label>
                <input
                    type="text"
                    id="reagent-code"
                    name="code"
                    className="input"
                    value={form.code}
                    onChange={handleChange}
                />
            </div>

            <div className={`${styles.field}`}>
                <label htmlFor="reagent-formula">Formula</label>
                <input
                    type="text"
                    id="reagent-formula"
                    name="formula"
                    className="input"
                    value={form.formula}
                    onChange={handleChange}
                />
            </div>

            <div className={`${styles.field} ${styles.full}`}>
                <label>Ubicaciones</label>
                {form.buildings.map((item, index) => (
                    <BuildingRow
                        key={index}
                        item={item}
                        index={index}
                        availableBuildings={availableBuildings}
                        loadingBuildings={loadingBuildings}
                        onChange={handleBuildingChange}
                        onRemove={handleRemoveBuilding}
                    />
                ))}
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddBuilding}>
                    Agregar edificio
                </button>
            </div>

            {/* ── Imagen y documento ── */}
            <div className={styles.section}>Imagen y documento</div>

            <div className={`${styles.field}`}>
                <label htmlFor="reagent-refImage">Imagen referencial</label>
                <FileUpload
                    value={form.refImage}
                    onChange={(url) => handleFileChange('refImage', url)} // 👈 Corregido
                    folder="reagents"
                    accept="image"
                    label="Imagen referencial"
                />
            </div>

            <div className={`${styles.field}`}>
                <label htmlFor="reagent-technicalSpec">Especificaciones técnicas</label>
                <FileUpload
                    value={form.technicalSpec}
                    onChange={(url) => handleFileChange('technicalSpec', url)} // 👈 Corregido
                    folder="reagents"
                    accept="document"
                    label="Ficha técnica (PDF)"
                />
            </div>

            {/* ── Visibilidad ── */}
            <div className={styles.section}>Visibilidad</div>

            <div className={`${styles.field} ${styles.checkbox}`}>
                <input
                    type="checkbox"
                    name="isActive"
                    id="Reagent-active"
                    checked={form.isActive}
                    onChange={handleChange}
                />
                <label htmlFor="Reagent-active">Activo (visible en el sitio)</label>
            </div>

            {error && <span className={styles.errorText}>{error}</span>}

            <div className={styles.actions}>
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleCancel} // 👈 Usa el nuevo handleCancel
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