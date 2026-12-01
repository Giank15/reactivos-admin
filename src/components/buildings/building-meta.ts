import { BuildingType, BuildingEquipmentType, BuildingSupplyType } from '@/types/building.types';

/** Etiquetas y colores de los tipos de paquetes — compartidos por las vistas. */
export const BUILDING_TYPE_LABELS: Record<BuildingType, string> = {
    Laboratorio: 'Laboratorio',
    Bodega: 'Bodega',
};

export const BUILDING_TYPE_COLORS: Record<BuildingType, string> = {
    Laboratorio: '#3b82f6',
    Bodega: '#ec4899',
};

export const BUILDING_EQUIPMENT_TYPE_LABELS: Record<BuildingEquipmentType, string> = {
    'Medición y volumétricos': 'Medición y volumétricos',
    'Contención y mezcla': 'Contención y mezcla',
    'Soporte y sujeción': 'Soporte y sujeción',
    'Calentamiento y separación': 'Calentamiento y separación',
    'Seguridad y protección': 'Seguridad y protección',
};

export const BUILDING_EQUIPMENT_TYPE_COLORS: Record<BuildingEquipmentType, string> = {
    'Medición y volumétricos': '#3b82f6',
    'Contención y mezcla': '#ec4899',
    'Soporte y sujeción': '#f59e0b',
    'Calentamiento y separación': '#0ea5e9',
    'Seguridad y protección': '#8b5cf6',
};

export const BUILDING_SUPPLY_TYPE_LABELS: Record<BuildingSupplyType, string> = {
    'Fungibles': 'Fungibles',
    'No fungibles': 'No fungibles',
};

export const BUILDING_SUPPLY_TYPE_COLORS: Record<BuildingSupplyType, string> = {
    'Fungibles': '#3b82f6',
    'No fungibles': '#ec4899',
};

