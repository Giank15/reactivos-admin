export type ToolType =
    | 'medicionVolumetricos'
    | 'contencionMezcla'
    | 'soporteSujecion'
    | 'calentamientoSeparacion'
    | 'seguridadProteccion';

export type ToolMaterial =
    | 'vidrio'
    | 'plastico'
    | 'porcelana'
    | 'metal';

/**
 * Forma que llega en la respuesta del backend cuando la organización
 * viene POBLADA (populate en findOne admin y findOnePublic).
 * Coincide con la proyección que definimos en ToolsService:
 * .populate('Buildings.BuildingId', 'slug name logo website')
 */
export interface ToolBuildingRef {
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
 * Forma que se ENVÍA al backend al crear/editar un Toolo — solo el ID
 * y el rol, no el objeto completo (el backend puebla al leer, no al escribir).
 */
export interface ToolBuildingInput {
    buildingId: string; // ObjectId de la organización
    amount?: number;
    shelfIds: string[];
}

export interface Tool {
    _id: string;
    slug: string;
    buildings: ToolBuildingRef[];
    name: string;
    type: ToolType;
    material: ToolMaterial;
    modelName: string;
    capacitance: string;
    totalAmount: number;
    shortDescription: string;
    description: string;
    refImage: string;
    certificateImage: string;
    technicalSpec: string;
    isCertified: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateToolDto {
    slug?: string;
    buildings?: ToolBuildingInput[];
    name: string;
    type: ToolType;
    material: ToolMaterial;
    modelName?: string;
    capacitance?: string;
    totalAmount?: number;
    shortDescription?: string;
    description?: string;
    refImage?: string;
    certificateImage?: string;
    technicalSpec?: string;
    isCertified?: boolean;
    isActive?: boolean;
}

export type UpdateToolDto = Partial<CreateToolDto>;