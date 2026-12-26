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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/entities/user.entity");
const listing_entity_1 = require("../listings/entities/listing.entity");
const user_status_enum_1 = require("../../common/enums/user-status.enum");
let AdminService = class AdminService {
    constructor(userRepository, listingRepository) {
        this.userRepository = userRepository;
        this.listingRepository = listingRepository;
    }
    getAllUsers() {
        return this.userRepository.find({
            select: {
                id: true,
                email: true,
                displayName: true,
                role: true,
                status: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
            },
            order: { createdAt: "DESC" },
        });
    }
    async getUserById(id) {
        const user = await this.userRepository.findOne({
            where: { id },
            select: {
                id: true,
                email: true,
                displayName: true,
                role: true,
                status: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException("User not found");
        }
        return user;
    }
    async suspendUser(id) {
        const user = await this.userRepository.findOne({
            where: { id },
        });
        if (!user) {
            throw new common_1.NotFoundException("User Not Fount!!!!!!!");
        }
        user.status = user_status_enum_1.UserStatus.SUSPENDED;
        return this.userRepository.save(user);
    }
    async activateUser(id) {
        const user = await this.userRepository.findOne({
            where: { id },
        });
        if (!user) {
            throw new common_1.NotFoundException("User Not Fount!!!!!");
        }
        user.status = user_status_enum_1.UserStatus.ACTIVE;
        return this.userRepository.save(user);
    }
    async removeListing(id) {
        const listing = await this.listingRepository.findOne({
            where: { id },
        });
        if (!listing) {
            throw new common_1.NotFoundException("List not found!!!!!");
        }
        await this.listingRepository.remove(listing);
        return {
            message: "Listing Removed Successfully"
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(listing_entity_1.Listing)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map