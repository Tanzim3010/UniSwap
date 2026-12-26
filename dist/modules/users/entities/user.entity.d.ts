import { Role } from '@/common/enums/role.enum';
import { UserStatus } from '@/common/enums/user-status.enum';
import { Report } from '@/modules/reports/entities/report.entity';
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    displayName: string;
    role: Role;
    status: UserStatus;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    reports: Report[];
    received_reports: Report[];
    reviewed_reports: Report[];
}
