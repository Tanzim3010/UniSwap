export declare class CreateCategoryDto {
    name: string;
    slug?: string;
    description?: string | null;
}
export declare class UpdateCategoryDto {
    name?: string;
    slug?: string;
    description?: string | null;
    isActive?: boolean;
}
