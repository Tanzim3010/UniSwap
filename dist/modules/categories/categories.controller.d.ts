import { CategoriesService } from "@/modules/categories/categories.service";
import { CreateCategoryDto, UpdateCategoryDto } from "@/modules/categories/dto/category.dto";
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(): Promise<import("./entities/category.entity").Category[]>;
    findBySlug(slug: string): Promise<import("./entities/category.entity").Category>;
    create(dto: CreateCategoryDto): Promise<import("./entities/category.entity").Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<import("./entities/category.entity").Category>;
    deactivate(id: string): Promise<void>;
}
