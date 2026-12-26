import { User } from "../../users/entities/user.entity";
import { Listing } from "../../listings/entities/listing.entity";
export declare enum ReportStatus {
    PENDING = "pending",
    REVIEWED = "reviewed",
    RESOLVED = "resolved",
    REJECTED = "rejected"
}
export declare class Report {
    id: string;
    reason: string;
    description: string | null;
    status: ReportStatus;
    moderation_note: string | null;
    reviewed_at: Date | null;
    created_at: Date;
    reporter: User;
    listing: Listing | null;
    reported_user: User | null;
    reviewer: User | null;
}
