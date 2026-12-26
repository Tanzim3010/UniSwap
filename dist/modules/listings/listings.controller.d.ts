import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { ListListingsQueryDto } from "@/modules/listings/dto/list-listings-query.dto";
import { CreateListingDto, UpdateListingDto } from "@/modules/listings/dto/listing.dto";
import { ListingsService } from "@/modules/listings/listings.service";
export declare class ListingsController {
    private readonly listingsService;
    constructor(listingsService: ListingsService);
    findAll(query: ListListingsQueryDto): Promise<{
        items: {
            seller: {
                id: string;
                displayName: string;
            };
            id: string;
            title: string;
            description: string | null;
            price: number | null;
            condition: import("./entities/listing.entity").ListingCondition;
            status: import("./entities/listing.entity").ListingStatus;
            imageUrls: string[];
            location: string | null;
            category: import("../categories/entities/category.entity").Category;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            reports: import("../reports/entities/report.entity").Report[];
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findMine(user: AuthUser, query: ListListingsQueryDto): Promise<{
        items: {
            seller: {
                id: string;
                displayName: string;
            };
            id: string;
            title: string;
            description: string | null;
            price: number | null;
            condition: import("./entities/listing.entity").ListingCondition;
            status: import("./entities/listing.entity").ListingStatus;
            imageUrls: string[];
            location: string | null;
            category: import("../categories/entities/category.entity").Category;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            reports: import("../reports/entities/report.entity").Report[];
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findById(id: string): Promise<{
        seller: {
            id: string;
            displayName: string;
        };
        id: string;
        title: string;
        description: string | null;
        price: number | null;
        condition: import("./entities/listing.entity").ListingCondition;
        status: import("./entities/listing.entity").ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    create(user: AuthUser, dto: CreateListingDto): Promise<{
        seller: {
            id: string;
            displayName: string;
        };
        id: string;
        title: string;
        description: string | null;
        price: number | null;
        condition: import("./entities/listing.entity").ListingCondition;
        status: import("./entities/listing.entity").ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    update(user: AuthUser, id: string, dto: UpdateListingDto): Promise<{
        seller: {
            id: string;
            displayName: string;
        };
        id: string;
        title: string;
        description: string | null;
        price: number | null;
        condition: import("./entities/listing.entity").ListingCondition;
        status: import("./entities/listing.entity").ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    remove(user: AuthUser, id: string): Promise<void>;
}
