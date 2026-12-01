export type ReagentClassification =
    | 'acidos'
    | 'oxidantes'
    | 'cancerigenosToxicosInflamables'
    | 'sales'
    | 'sulfatosSulfitos'
    | 'basesOxidosMetales'
    | 'solidosOrganicosColorantesInertes';

/**
 * Forma que llega en la respuesta del backend cuando la organización
 * viene POBLADA (populate en findOne admin y findOnePublic).
 * Coincide con la proyección que definimos en ReagentsService:
 * .populate('Buildings.BuildingId', 'slug name logo website')
 */
export interface ReagentBuildingRef {
    amount: number;
    buildingId: string | {
        _id?: string;
        slug?: string;
        type?: string;
        name?: string;
        location?: string;
    };
    shelfIds?: Array<
        | string
        | {
            _id?: string;
            buildingId?: string;
            name?: string;
        }
        | null
    >;
}

/**
 * Forma que se ENVÍA al backend al crear/editar un Reagento — solo el ID
 * y el rol, no el objeto completo (el backend puebla al leer, no al escribir).
 */
export interface ReagentBuildingInput {
    buildingId: string; // ObjectId de la organización
    amount?: number;
    shelfIds: string[];
}

export interface Reagent {
    _id: string;
    slug: string;
    buildings: ReagentBuildingRef[];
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
    createdAt: string;
    updatedAt?: string;
}

export interface CreateReagentDto {
    slug?: string;
    buildings?: ReagentBuildingInput[];
    name: string;
    classification: ReagentClassification;
    code?: string;
    formula?: string;
    totalAmount?: number;
    shortDescription?: string;
    description?: string;
    refImage?: string;
    technicalSpec?: string;
    isActive?: boolean;
}

export type UpdateReagentDto = Partial<CreateReagentDto>;