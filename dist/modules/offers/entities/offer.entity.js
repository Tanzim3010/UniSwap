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
exports.Offer = exports.OfferStatus = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../../users/entities/user.entity");
var OfferStatus;
(function (OfferStatus) {
    OfferStatus["PENDING"] = "pending";
})(OfferStatus || (exports.OfferStatus = OfferStatus = {}));
let Offer = class Offer {
};
exports.Offer = Offer;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Offer.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "listing_id", type: "uuid" }),
    __metadata("design:type", String)
], Offer.prototype, "listingId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "buyer_id", type: "uuid" }),
    __metadata("design:type", String)
], Offer.prototype, "buyerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "buyer_id", referencedColumnName: "id" }),
    __metadata("design:type", user_entity_1.User)
], Offer.prototype, "buyer", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: "offered_price",
        type: "numeric",
        precision: 10,
        scale: 2,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Offer.prototype, "offeredPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "text", nullable: true }),
    __metadata("design:type", Object)
], Offer.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: OfferStatus,
        enumName: "offer_status",
        default: OfferStatus.PENDING,
    }),
    __metadata("design:type", String)
], Offer.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Offer.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Offer.prototype, "updatedAt", void 0);
exports.Offer = Offer = __decorate([
    (0, typeorm_1.Entity)("offers"),
    (0, typeorm_1.Index)("uq_offers_one_pending_per_buyer_listing", ["listingId", "buyerId"], {
        unique: true,
        where: `"status" = 'pending'`,
    })
], Offer);
//# sourceMappingURL=offer.entity.js.map