import { Repository } from "typeorm";
import { Category } from "@/modules/categories/entities/category.entity";
import { CreateCategoryDto, UpdateCategoryDto } from "@/modules/categories/dto/category.dto";
export declare class CategoriesService {
    private readonly categoryRepository;
    constructor(categoryRepository: Repository<Category>);
    findAll(): Promise<Category[]>;
    findBySlug(slug: string): Promise<Category>;
    findActiveById(id: string): Promise<Category>;
    create(dto: CreateCategoryDto): Promise<Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<Category>;
    deactivate(id: string): Promise<void>;
    private findById;
    private ensureSlugAvailable;
    private createSlug;
    private validateSlug;
}
