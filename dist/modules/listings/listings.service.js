"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const categories_service_1 = require("../categories/categories.service");
const list_listings_query_dto_1 = require("./dto/list-listings-query.dto");
const listing_entity_1 = require("./entities/listing.entity");
let ListingsService = class ListingsService {
    constructor(listingRepository, categoriesService) {
        this.listingRepository = listingRepository;
        this.categoriesService = categoriesService;
    }
    async findAll(query) {
        this.validatePriceRange(query);
        const builder = this.withPublicRelations()
            .andWhere("listing.status = :status", { status: listing_entity_1.ListingStatus.ACTIVE })
            .andWhere("category.is_active = :categoryActive", {
            categoryActive: true,
        });
        this.applyFilters(builder, query);
        this.applySorting(builder, query.sort);
        const [listings, total] = await builder
            .skip((query.page - 1) * query.limit)
            .take(query.limit)
            .getManyAndCount();
        return {
            items: listings.map((listing) => this.toResponse(listing)),
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.ceil(total / query.limit),
        };
    }
    async findMine(sellerId, query) {
        this.validatePriceRange(query);
        const builder = this.withPublicRelations().andWhere("seller.id = :sellerId", { sellerId });
        this.applyFilters(builder, query);
        this.applySorting(builder, query.sort);
        const [listings, total] = await builder
            .skip((query.page - 1) * query.limit)
            .take(query.limit)
            .getManyAndCount();
        return {
            items: listings.map((listing) => this.toResponse(listing)),
            total,
            page: query.page,
            limit: query.limit,
            totalPages: Math.ceil(total / query.limit),
        };
    }
    async findById(id) {
        const listing = await this.loadListing(id);
        if (listing.status !== listing_entity_1.ListingStatus.ACTIVE || !listing.category.isActive) {
            throw new common_1.NotFoundException("Listing not found");
        }
        return this.toResponse(listing);
    }
    async create(sellerId, dto) {
        const { categoryId, ...data } = dto;
        const category = await this.categoriesService.findActiveById(categoryId);
        const listing = this.listingRepository.create({
            ...data,
            imageUrls: dto.imageUrls ?? [],
            location: dto.location ?? null,
            category,
            seller: { id: sellerId },
        });
        const saved = await this.listingRepository.save(listing);
        return this.toResponse(await this.loadListing(saved.id));
    }
    async update(id, sellerId, dto) {
        const listing = await this.loadOwnedListing(id, sellerId);
        const { categoryId, ...changes } = dto;
        if (categoryId !== undefined) {
            listing.category =
                await this.categoriesService.findActiveById(categoryId);
        }
        Object.assign(listing, changes);
        await this.listingRepository.save(listing);
        return this.toResponse(await this.loadListing(id));
    }
    async remove(id, sellerId) {
        const listing = await this.loadOwnedListing(id, sellerId);
        await this.listingRepository.softRemove(listing);
    }
    withPublicRelations() {
        return this.listingRepository
            .createQueryBuilder("listing")
            .innerJoinAndSelect("listing.category", "category")
            .innerJoin("listing.seller", "seller")
            .addSelect(["seller.id", "seller.displayName"]);
    }
    async loadListing(id) {
        const listing = await this.withPublicRelations()
            .where("listing.id = :id", { id })
            .getOne();
        if (!listing) {
            throw new common_1.NotFoundException("Listing not found");
        }
        return listing;
    }
    async loadOwnedListing(id, sellerId) {
        const listing = await this.withPublicRelations()
            .where("listing.id = :id", { id })
            .andWhere("seller.id = :sellerId", { sellerId })
            .getOne();
        if (!listing) {
            throw new common_1.NotFoundException("Listing not found");
        }
        return listing;
    }
    applyFilters(builder, query) {
        if (query.search) {
            builder.andWhere("(listing.title ILIKE :search OR listing.description ILIKE :search)", { search: `%${query.search}%` });
        }
        if (query.categoryId) {
            builder.andWhere("category.id = :categoryId", {
                categoryId: query.categoryId,
            });
        }
        if (query.minPrice !== undefined) {
            builder.andWhere("listing.price >= :minPrice", {
                minPrice: query.minPrice,
            });
        }
        if (query.maxPrice !== undefined) {
            builder.andWhere("listing.price <= :maxPrice", {
                maxPrice: query.maxPrice,
            });
        }
    }
    applySorting(builder, sort) {
        switch (sort) {
            case list_listings_query_dto_1.ListingSort.PRICE_ASC:
                builder
                    .orderBy("listing.price", "ASC")
                    .addOrderBy("listing.createdAt", "DESC");
                break;
            case list_listings_query_dto_1.ListingSort.PRICE_DESC:
                builder
                    .orderBy("listing.price", "DESC")
                    .addOrderBy("listing.createdAt", "DESC");
                break;
            default:
                builder.orderBy("listing.createdAt", "DESC");
        }
    }
    validatePriceRange(query) {
        if (query.minPrice !== undefined &&
            query.maxPrice !== undefined &&
            query.minPrice > query.maxPrice) {
            throw new common_1.BadRequestException("minPrice must not exceed maxPrice");
        }
    }
    toResponse(listing) {
        const { seller, ...data } = listing;
        return {
            ...data,
            seller: {
                id: seller.id,
                displayName: seller.displayName,
            },
        };
    }
};
exports.ListingsService = ListingsService;
exports.ListingsService = ListingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        categories_service_1.CategoriesService])
], ListingsService);
//# sourceMappingURL=listings.service.js.map