export type Role = "USER" | "ADMIN" | "SUPER_ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "PENDING";
export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
export type ListingStatus = "ACTIVE" | "SOLD" | "RESERVED";
export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";
export type TransactionStatus = "reserved" | "completed" | "cancelled";
export type ReportStatus = "pending" | "reviewed" | "resolved" | "rejected";

export interface User {
    id: string;
    email: string;
    displayName: string;
    avatarUrl?: string | null;
    role: Role;
    status: UserStatus;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface MarketplaceReport {
    id: string;
    reason: string;
    description: string | null;
    status: ReportStatus;
    moderation_note: string | null;
    reviewed_at: string | null;
    created_at: string;
    reporter: Pick<User, "id" | "displayName" | "email">;
    listing: {
        id: string;
        title: string;
        description: string | null;
        status: ListingStatus;
        createdAt: string;
    } | null;
    reported_user: Pick<User, "id" | "displayName" | "email" | "status"> | null;
    reviewer: Pick<User, "id" | "displayName" | "email"> | null;
}

export interface Category{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    isActive: boolean;
}

export interface Listing {
    id: string;
    title: string;
    description: string;
    price: number | string;
    condition: ListingCondition;
    status: ListingStatus;
    imageUrl: string[] | null;
    location?: string | null;
    categoryId: string;
    category?: Category;
    sellerId: string;
    seller?: Pick<User, "id" | "displayName" | "email">;
    createdAt: string;
    updatedAt: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface LoginResponse {
    message: string;
    access_token: string;
    user: User;
}

export function formatPrice(price: number | string): string {
    const num = typeof price === "string" ? Number(price) : price;
    if(!Number.isFinite(num)) {
        return "৳ 0";

    }
    return `৳ ${num.toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
}

export function conditionLabel(condition: ListingCondition):string{
    const map: Record<ListingCondition, string> = {
        NEW: "New",
        LIKE_NEW: "Like New",
        GOOD: "Good",
        FAIR: "Fair",
    };
    return map[condition] ?? condition;
}

export function isAdminRole(role?: Role): boolean {
    return role === "ADMIN" || role === "SUPER_ADMIN";
}
