import { ReagentClassification } from '@/types/reagent.types';

export const REAGENT_CLASSIFICATION_LABELS: Record<ReagentClassification, string> = {
    acidos: 'Ácidos (Inorgánicos y Orgánicos)',
    oxidantes: 'Oxidantes (y Peróxidos-Nitratos)',
    cancerigenosToxicosInflamables: 'Cancerígenos - Tóxicos - Inflamables',
    sales: 'Sales (Inorgánicas y Orgánicas)',
    sulfatosSulfitos: 'Sulfatos y Sulfitos',
    basesOxidosMetales: 'Bases, Óxidos y Metales (Inorgánicos)',
    solidosOrganicosColorantesInertes: 'Sólidos Orgánicos, Colorantes e Inertes',
};

export const REAGENT_CLASSIFICATION_COLORS: Record<ReagentClassification, string> = {
    acidos: '#3b82f6',
    oxidantes: '#ec4899',
    cancerigenosToxicosInflamables: '#f59e0b',
    sales: '#0ea5e9',
    sulfatosSulfitos: '#8b5cf6',
    basesOxidosMetales: '#5cf671',
    solidosOrganicosColorantesInertes: '#c43535',
};