import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { Listing } from "../listings/entities/listing.entity";
import { Offer } from "../offers/entities/offer.entity";
import { Transaction } from "../transactions/entities/transaction.entity";
import { Report } from "../reports/entities/report.entity";
export declare class AnalyticsService {
    private readonly userRepository;
    private readonly listingRepository;
    private readonly offerRepository;
    private readonly transactionRepository;
    private readonly reportRepository;
    constructor(userRepository: Repository<User>, listingRepository: Repository<Listing>, offerRepository: Repository<Offer>, transactionRepository: Repository<Transaction>, reportRepository: Repository<Report>);
    getStatics(): Promise<{
        totalUsers: number;
        totalListings: number;
        totalOffers: number;
        totalReports: number;
        totalTransactions: number;
        pendingReports: number;
    }>;
}
