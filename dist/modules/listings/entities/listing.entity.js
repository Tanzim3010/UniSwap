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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Listing = exports.ListingStatus = exports.ListingCondition = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
const category_entity_1 = require("../../categories/entities/category.entity");
const report_entity_1 = require("../../reports/entities/report.entity");
var ListingCondition;
(function (ListingCondition) {
    ListingCondition["NEW"] = "NEW";
    ListingCondition["LIKE_NEW"] = "LIKE_NEW";
    ListingCondition["GOOD"] = "GOOD";
    ListingCondition["FAIR"] = "FAIR";
})(ListingCondition || (exports.ListingCondition = ListingCondition = {}));
var ListingStatus;
(function (ListingStatus) {
    ListingStatus["ACTIVE"] = "ACTIVE";
    ListingStatus["RESERVED"] = "RESERVED";
    ListingStatus["SOLD"] = "SOLD";
})(ListingStatus || (exports.ListingStatus = ListingStatus = {}));
let Listing = class Listing {
};
exports.Listing = Listing;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Listing.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 160 }),
    __metadata("design:type", String)
], Listing.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "double precision", nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "price", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 20 }),
    __metadata("design:type", String)
], Listing.prototype, "condition", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 20, default: ListingStatus.ACTIVE }),
    __metadata("design:type", String)
], Listing.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "image_urls",
        type: "text",
        array: true,
        default: () => "'{}'",
    }),
    __metadata("design:type", Array)
], Listing.prototype, "imageUrls", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 160, nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => category_entity_1.Category, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "category_id" }),
    __metadata("design:type", category_entity_1.Category)
], Listing.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "seller_id" }),
    __metadata("design:type", user_entity_1.User)
], Listing.prototype, "seller", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Listing.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Listing.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: "deleted_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Object)
], Listing.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => report_entity_1.Report, (report) => report.listing),
    __metadata("design:type", Array)
], Listing.prototype, "reports", void 0);
exports.Listing = Listing = __decorate([
    (0, typeorm_1.Entity)("listings"),
    (0, typeorm_1.Index)("idx_listings_category_status", ["category", "status"]),
    (0, typeorm_1.Index)("idx_listings_seller", ["seller"])
], Listing);
//# sourceMappingURL=listing.entity.js.map