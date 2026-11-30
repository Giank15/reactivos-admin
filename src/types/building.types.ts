export type BuildingType = 'Laboratorio' | 'Bodega';
export type BuildingManagerRole = 'responsable' | 'pasante';
export type BuildingEquipmentType = 'Medición y volumétricos' | 'Contención y mezcla' | 'Soporte y sujeción' | 'Calentamiento y separación' | 'Seguridad y protección';
export type BuildingSupplyType = 'Fungibles' | 'No fungibles';

/**
 * Forma que llega en la respuesta del backend cuando la organización
 * viene POBLADA (populate en findOne admin y findOnePublic).
 * Coincide con la proyección que definimos en BuildingsService:
 * .populate('Managers.ManagerId', 'slug name logo website')
 */
export interface BuildingManagerRef {
    role: BuildingManagerRole;
    managerId: string | {
        _id?: string;
        slug?: string;
        name?: string;
        whatsappNumber?: string;
        contactEmail?: string[];
    };
}

/**
 * Forma que se ENVÍA al backend al crear/editar un Buildingo — solo el ID
 * y el rol, no el objeto completo (el backend puebla al leer, no al escribir).
 */
export interface BuildingManagerInput {
    managerId: string; // ObjectId de la organización
    role: BuildingManagerRole;
}

/** Item de equipo de un Buildingoratorio. */
export interface BuildingEquipmentItem {
    name: string;
    description?: string;
    capacitance?: string;
    refImage?: string;
    technicalSpec?: string;
    type: BuildingEquipmentType;
}

/** Item de insumos y consumibles de un Buildingoratorio. */
export interface BuildingSupplyItem {
    name: string;
    description?: string;
    amount?: number;
    refImage?: string;
    type: BuildingSupplyType;
}

export interface Building {
    _id: string;
    slug: string;
    managers: BuildingManagerRef[];
    type: BuildingType;
    name: string;
    location: string;
    shortDescription: string;
    description: string;
    equipments: BuildingEquipmentItem[];
    supplies: BuildingSupplyItem[];
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateBuildingDto {
    slug?: string;
    managers?: BuildingManagerInput[];
    type: BuildingType;
    name: string;
    location?: string;
    shortDescription?: string;
    description?: string;
    equipments?: BuildingEquipmentItem[];
    supplies?: BuildingSupplyItem[];
    isActive?: boolean;
}

export type UpdateBuildingDto = Partial<CreateBuildingDto>;