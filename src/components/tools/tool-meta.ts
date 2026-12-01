import { ToolType, ToolMaterial } from '@/types/tool.types';

export const TOOL_TYPE_LABELS: Record<ToolType, string> = {
    medicionVolumetricos: 'Medición y volumétricos',
    contencionMezcla: 'Contención y mezcla',
    soporteSujecion: 'Soporte y sujeción',
    calentamientoSeparacion: 'Calentamiento y separación',
    seguridadProteccion: 'Seguridad y protección',
};

export const TOOL_TYPE_COLORS: Record<ToolType, string> = {
    medicionVolumetricos: '#3b82f6',
    contencionMezcla: '#ec4899',
    soporteSujecion: '#f59e0b',
    calentamientoSeparacion: '#0ea5e9',
    seguridadProteccion: '#8b5cf6',
};

export const TOOL_MATERIAL_LABELS: Record<ToolMaterial, string> = {
    vidrio: 'Vidrio',
    plastico: 'Plástico',
    porcelana: 'Porcelana',
    metal: 'Metal',
};

export const TOOL_MATERIAL_COLORS: Record<ToolMaterial, string> = {
    vidrio: '#3b82f6',
    plastico: '#ec4899',
    porcelana: '#f59e0b',
    metal: '#8b5cf6',
};