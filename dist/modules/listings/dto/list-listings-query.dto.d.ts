export declare enum ListingSort {
    NEWEST = "newest",
    PRICE_ASC = "price_asc",
    PRICE_DESC = "price_desc"
}
export declare class ListListingsQueryDto {
    page: number;
    limit: number;
    search?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    sort: ListingSort;
}
