import { Repository } from 'typeorm';
import { Listing } from '@/modules/listings/entities/listing.entity';
import { User } from '@/modules/users/entities/user.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { Report } from './entities/report.entity';
export declare class ReportsService {
    private readonly reportRepository;
    private readonly listingRepository;
    private readonly userRepository;
    constructor(reportRepository: Repository<Report>, listingRepository: Repository<Listing>, userRepository: Repository<User>);
    createReport(reporterId: string, createReportDto: CreateReportDto): Promise<Report>;
    createListingReport(listingId: string, reporterId: string, createReportDto: CreateReportDto): Promise<Report>;
    createUserReport(userId: string, reporterId: string, createReportDto: CreateReportDto): Promise<Report>;
    getAllReports(): Promise<Report[]>;
    getReportById(id: string): Promise<Report>;
    resolveReport(id: string, reviewerId: string, resolveReportDto: ResolveReportDto): Promise<Report>;
}
