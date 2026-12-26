import { Offer } from "@/modules/offers/entities/offer.entity";
import { User } from "@/modules/users/entities/user.entity";
export declare enum TransactionStatus {
    RESERVED = "reserved"
}
export declare class Transaction {
    id: string;
    listingId: string;
    offerId: string;
    offer: Offer;
    buyerId: string;
    buyer: User;
    sellerId: string;
    seller: User;
    status: TransactionStatus;
    completedAt: Date | null;
    cancelledAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
