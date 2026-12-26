import { Repository } from "typeorm";
import { CategoriesService } from "@/modules/categories/categories.service";
import { ListListingsQueryDto } from "@/modules/listings/dto/list-listings-query.dto";
import { CreateListingDto, UpdateListingDto } from "@/modules/listings/dto/listing.dto";
import { Listing, ListingStatus } from "@/modules/listings/entities/listing.entity";
export declare class ListingsService {
    private readonly listingRepository;
    private readonly categoriesService;
    constructor(listingRepository: Repository<Listing>, categoriesService: CategoriesService);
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
            condition: import("@/modules/listings/entities/listing.entity").ListingCondition;
            status: ListingStatus;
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
    findMine(sellerId: string, query: ListListingsQueryDto): Promise<{
        items: {
            seller: {
                id: string;
                displayName: string;
            };
            id: string;
            title: string;
            description: string | null;
            price: number | null;
            condition: import("@/modules/listings/entities/listing.entity").ListingCondition;
            status: ListingStatus;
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
        condition: import("@/modules/listings/entities/listing.entity").ListingCondition;
        status: ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    create(sellerId: string, dto: CreateListingDto): Promise<{
        seller: {
            id: string;
            displayName: string;
        };
        id: string;
        title: string;
        description: string | null;
        price: number | null;
        condition: import("@/modules/listings/entities/listing.entity").ListingCondition;
        status: ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    update(id: string, sellerId: string, dto: UpdateListingDto): Promise<{
        seller: {
            id: string;
            displayName: string;
        };
        id: string;
        title: string;
        description: string | null;
        price: number | null;
        condition: import("@/modules/listings/entities/listing.entity").ListingCondition;
        status: ListingStatus;
        imageUrls: string[];
        location: string | null;
        category: import("../categories/entities/category.entity").Category;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        reports: import("../reports/entities/report.entity").Report[];
    }>;
    remove(id: string, sellerId: string): Promise<void>;
    private withPublicRelations;
    private loadListing;
    private loadOwnedListing;
    private applyFilters;
    private applySorting;
    private validatePriceRange;
    private toResponse;
}
