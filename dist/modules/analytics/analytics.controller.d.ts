import { AnalyticsService } from "./analytics.service";
export declare class AnalyticsController {
    private readonly anlyticsService;
    constructor(anlyticsService: AnalyticsService);
    getStatistics(): Promise<{
        totalUsers: number;
        totalListings: number;
        totalOffers: number;
        totalReports: number;
        totalTransactions: number;
        pendingReports: number;
    }>;
}
