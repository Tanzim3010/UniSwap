import { AuthUser } from '@/common/interfaces/auth-user.interface';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    createReport(reporter: AuthUser, createReportDto: CreateReportDto): Promise<import("./entities/report.entity").Report>;
    createListingReport(listingId: string, reporter: AuthUser, createReportDto: CreateReportDto): Promise<import("./entities/report.entity").Report>;
    createUserReport(userId: string, reporter: AuthUser, createReportDto: CreateReportDto): Promise<import("./entities/report.entity").Report>;
    getAllReports(): Promise<import("./entities/report.entity").Report[]>;
    getReportById(id: string): Promise<import("./entities/report.entity").Report>;
    resolveReport(id: string, reviewer: AuthUser, resolveReportDto: ResolveReportDto): Promise<import("./entities/report.entity").Report>;
}
