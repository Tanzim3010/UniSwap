import { User } from "../../users/entities/user.entity";
export declare class EmailVerification {
    id: string;
    user: User;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    verifiedAt: Date | null;
    createdAt: Date;
}
