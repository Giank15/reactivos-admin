export interface Shelf {
    _id: string;
    slug: string;
    buildingId: string | {
        _id?: string;
        slug?: string;
        type?: string;
        name?: string;
        location?: string;
    };
    name: string;
    description: string;
    isActive: boolean;
    createdAt: string;
    updatedAt?: string;
}

export interface CreateShelfDto {
    slug?: string;
    buildingId?: string;
    name: string;
    description?: string;
    isActive?: boolean;
}

export type UpdateShelfDto = Partial<CreateShelfDto>;