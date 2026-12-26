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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const listing_entity_1 = require("../listings/entities/listing.entity");
const user_entity_1 = require("../users/entities/user.entity");
const report_entity_1 = require("./entities/report.entity");
let ReportsService = class ReportsService {
    constructor(reportRepository, listingRepository, userRepository) {
        this.reportRepository = reportRepository;
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
    }
    async createReport(reporterId, createReportDto) {
        const listingId = createReportDto.listingId ?? undefined;
        const reportedUserId = createReportDto.reportedUserId ?? undefined;
        if (listingId !== undefined && reportedUserId === undefined) {
            return this.createListingReport(listingId, reporterId, createReportDto);
        }
        if (reportedUserId !== undefined && listingId === undefined) {
            return this.createUserReport(reportedUserId, reporterId, createReportDto);
        }
        throw new common_1.BadRequestException('Exactly one of listingId or reportedUserId must be provided');
    }
    async createListingReport(listingId, reporterId, createReportDto) {
        const [listing, reporter] = await Promise.all([
            this.listingRepository.findOne({ where: { id: listingId } }),
            this.userRepository.findOne({ where: { id: reporterId } }),
        ]);
        if (!listing) {
            throw new common_1.NotFoundException(`Listing ${listingId} not found`);
        }
        if (!reporter) {
            throw new common_1.NotFoundException(`Reporter ${reporterId} not found`);
        }
        const report = this.reportRepository.create({
            reporter: { id: reporter.id },
            listing: { id: listing.id },
            reported_user: null,
            reason: createReportDto.reason,
            description: createReportDto.description ?? null,
            status: report_entity_1.ReportStatus.PENDING,
        });
        return this.reportRepository.save(report);
    }
    async createUserReport(userId, reporterId, createReportDto) {
        if (userId === reporterId) {
            throw new common_1.BadRequestException('You cannot report yourself');
        }
        const [reportedUser, reporter] = await Promise.all([
            this.userRepository.findOne({ where: { id: userId } }),
            this.userRepository.findOne({ where: { id: reporterId } }),
        ]);
        if (!reportedUser) {
            throw new common_1.NotFoundException(`User ${userId} not found`);
        }
        if (!reporter) {
            throw new common_1.NotFoundException(`Reporter ${reporterId} not found`);
        }
        const report = this.reportRepository.create({
            reporter: { id: reporter.id },
            listing: null,
            reported_user: { id: reportedUser.id },
            reason: createReportDto.reason,
            description: createReportDto.description ?? null,
            status: report_entity_1.ReportStatus.PENDING,
        });
        return this.reportRepository.save(report);
    }
    async getAllReports() {
        return this.reportRepository.find({
            relations: {
                reporter: true,
                listing: true,
                reported_user: true,
                reviewer: true,
            },
            order: { created_at: 'DESC' },
        });
    }
    async getReportById(id) {
        const report = await this.reportRepository.findOne({
            where: { id },
            relations: {
                reporter: true,
                listing: true,
                reported_user: true,
                reviewer: true,
            },
        });
        if (!report) {
            throw new common_1.NotFoundException(`Report ${id} not found`);
        }
        return report;
    }
    async resolveReport(id, reviewerId, resolveReportDto) {
        const report = await this.reportRepository.findOne({ where: { id } });
        if (!report) {
            throw new common_1.NotFoundException(`Report ${id} not found`);
        }
        const reviewer = await this.userRepository.findOne({
            where: { id: reviewerId },
        });
        if (!reviewer) {
            throw new common_1.NotFoundException(`Reviewer ${reviewerId} not found`);
        }
        report.status = resolveReportDto.status;
        report.reviewer = this.userRepository.create({ id: reviewer.id });
        report.reviewed_at = new Date();
        if (resolveReportDto.moderation_note !== undefined) {
            report.moderation_note = resolveReportDto.moderation_note;
        }
        return this.reportRepository.save(report);
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(report_entity_1.Report)),
    __param(1, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReportsService);
//# sourceMappingURL=reports.service.js.map