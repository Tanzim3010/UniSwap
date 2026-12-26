import { User } from "@/modules/users/entities/user.entity";
export declare enum OfferStatus {
    PENDING = "pending"
}
export declare class Offer {
    id: string;
    listingId: string;
    buyerId: string;
    buyer: User;
    offeredPrice: string | null;
    message: string | null;
    status: OfferStatus;
    createdAt: Date;
    updatedAt: Date;
}
