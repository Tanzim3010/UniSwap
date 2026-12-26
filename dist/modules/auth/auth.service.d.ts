import { UsersService } from "../users/users.service";
import { JwtService } from "@nestjs/jwt";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { UserStatus } from "@/src/common/enums/user-status.enum";
import { EmailVerification } from "./entities/email-verification.entity";
import { Repository } from "typeorm/repository/Repository.js";
import { MailService } from "@/src/mails/mail.service";
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly mailService;
    private readonly emailVerificationRepository;
    constructor(usersService: UsersService, jwtService: JwtService, mailService: MailService, emailVerificationRepository: Repository<EmailVerification>);
    register(dto: RegisterDto): Promise<{
        message: string;
        user: {
            id: string;
            email: string;
            displayName: string;
            role: import("../../common/enums/role.enum").Role;
            status: UserStatus;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            reports: import("../reports/entities/report.entity").Report[];
            received_reports: import("../reports/entities/report.entity").Report[];
            reviewed_reports: import("../reports/entities/report.entity").Report[];
        };
    }>;
    verifyEmail(token: string): Promise<{
        message: string;
    }>;
    signIn(dto: LoginDto): Promise<{
        message: string;
        access_token: string;
        user: {
            id: string;
            email: string;
            displayName: string;
            role: import("../../common/enums/role.enum").Role;
            status: UserStatus;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            reports: import("../reports/entities/report.entity").Report[];
            received_reports: import("../reports/entities/report.entity").Report[];
            reviewed_reports: import("../reports/entities/report.entity").Report[];
        };
    }>;
}
