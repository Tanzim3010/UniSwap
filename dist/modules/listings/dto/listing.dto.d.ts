import { ListingCondition, ListingStatus } from "@/modules/listings/entities/listing.entity";
export declare class CreateListingDto {
    title: string;
    description: string;
    price: number;
    condition: ListingCondition;
    categoryId: string;
    imageUrls?: string[];
    location?: string | null;
}
export declare class UpdateListingDto {
    title?: string;
    description?: string;
    price?: number;
    condition?: ListingCondition;
    categoryId?: string;
    imageUrls?: string[];
    location?: string | null;
    status?: ListingStatus;
}
