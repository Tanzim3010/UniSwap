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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("./entities/category.entity");
let CategoriesService = class CategoriesService {
    constructor(categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    findAll() {
        return this.categoryRepository.find({
            where: { isActive: true },
            order: { name: "ASC" },
        });
    }
    async findBySlug(slug) {
        const category = await this.categoryRepository.findOne({
            where: { slug, isActive: true },
        });
        if (!category) {
            throw new common_1.NotFoundException("Category not found");
        }
        return category;
    }
    async findActiveById(id) {
        const category = await this.categoryRepository.findOne({
            where: { id, isActive: true },
        });
        if (!category) {
            throw new common_1.NotFoundException("Active category not found");
        }
        return category;
    }
    async create(dto) {
        const slug = dto.slug ?? this.createSlug(dto.name);
        this.validateSlug(slug);
        await this.ensureSlugAvailable(slug);
        const category = this.categoryRepository.create({
            name: dto.name,
            slug,
            description: dto.description ?? null,
        });
        return this.categoryRepository.save(category);
    }
    async update(id, dto) {
        const category = await this.findById(id);
        if (dto.slug && dto.slug !== category.slug) {
            await this.ensureSlugAvailable(dto.slug, id);
        }
        Object.assign(category, dto);
        return this.categoryRepository.save(category);
    }
    async deactivate(id) {
        const category = await this.findById(id);
        category.isActive = false;
        await this.categoryRepository.save(category);
    }
    async findById(id) {
        const category = await this.categoryRepository.findOne({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException("Category not found");
        }
        return category;
    }
    async ensureSlugAvailable(slug, exceptId) {
        const existing = await this.categoryRepository.findOne({ where: { slug } });
        if (existing && existing.id !== exceptId) {
            throw new common_1.ConflictException("A category with this slug already exists");
        }
    }
    createSlug(name) {
        const slug = name
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 120)
            .replace(/-$/g, "");
        this.validateSlug(slug);
        return slug;
    }
    validateSlug(slug) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            throw new common_1.BadRequestException("Category name must produce a valid URL slug or provide one explicitly");
        }
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map