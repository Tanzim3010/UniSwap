import { User } from "@/modules/users/entities/user.entity";
import { Category } from "@/modules/categories/entities/category.entity";
import { Report } from "@/modules/reports/entities/report.entity";
export declare enum ListingCondition {
    NEW = "NEW",
    LIKE_NEW = "LIKE_NEW",
    GOOD = "GOOD",
    FAIR = "FAIR"
}
export declare enum ListingStatus {
    ACTIVE = "ACTIVE",
    RESERVED = "RESERVED",
    SOLD = "SOLD"
}
export declare class Listing {
    id: string;
    title: string;
    description: string | null;
    price: number | null;
    condition: ListingCondition;
    status: ListingStatus;
    imageUrls: string[];
    location: string | null;
    category: Category;
    seller: User;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    reports: Report[];
}
