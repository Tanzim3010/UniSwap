import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            displayName: string;
            role: import("../../common/enums/role.enum").Role;
            status: import("../../common/enums/user-status.enum").UserStatus;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            reports: import("../reports/entities/report.entity").Report[];
            received_reports: import("../reports/entities/report.entity").Report[];
            reviewed_reports: import("../reports/entities/report.entity").Report[];
        };
    }>;
    verifyEmail(dto: VerifyEmailDto): Promise<{
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        message: string;
        access_token: string;
        user: {
            id: string;
            email: string;
            displayName: string;
            role: import("../../common/enums/role.enum").Role;
            status: import("../../common/enums/user-status.enum").UserStatus;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            reports: import("../reports/entities/report.entity").Report[];
            received_reports: import("../reports/entities/report.entity").Report[];
            reviewed_reports: import("../reports/entities/report.entity").Report[];
        };
    }>;
}
