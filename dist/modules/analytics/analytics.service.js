"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const listing_entity_1 = require("../listings/entities/listing.entity");
const offer_entity_1 = require("../offers/entities/offer.entity");
const transaction_entity_1 = require("../transactions/entities/transaction.entity");
const report_entity_1 = require("../reports/entities/report.entity");
const common_1 = require("@nestjs/common");
let AnalyticsService = class AnalyticsService {
    constructor(userRepository, listingRepository, offerRepository, transactionRepository, reportRepository) {
        this.userRepository = userRepository;
        this.listingRepository = listingRepository;
        this.offerRepository = offerRepository;
        this.transactionRepository = transactionRepository;
        this.reportRepository = reportRepository;
    }
    async getStatics() {
        const [totalUsers, totalListings, totalOffers, totalTransactions, totalReports, pendingReports,] = await Promise.all([
            this.userRepository.count(),
            this.listingRepository.count(),
            this.offerRepository.count(),
            this.transactionRepository.count(),
            this.reportRepository.count(),
            this.reportRepository.count({
                where: { status: 'pending' },
            }),
        ]);
        return {
            totalUsers,
            totalListings,
            totalOffers,
            totalReports,
            totalTransactions,
            pendingReports,
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __param(2, (0, typeorm_1.InjectRepository)(offer_entity_1.Offer)),
    __param(3, (0, typeorm_1.InjectRepository)(transaction_entity_1.Transaction)),
    __param(4, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map