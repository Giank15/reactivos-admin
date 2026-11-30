export interface Manager {
    _id: string;
    slug: string;
    name: string;
    professionalTitle: string;
    description: string;
    website?: string;
    whatsappNumber: string;
    contactEmail: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateManagerDto {
    slug?: string;
    name: string;
    professionalTitle?: string;
    description?: string;
    website?: string;
    whatsappNumber?: string;
    contactEmail?: string[];
    isActive?: boolean;
}

export type UpdateManagerDto = Partial<CreateManagerDto>;