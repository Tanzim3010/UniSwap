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
exports.Transaction = exports.TransactionStatus = void 0;
const typeorm_1 = require("typeorm");
const offer_entity_1 = require("../../offers/entities/offer.entity");
const user_entity_1 = require("../../users/entities/user.entity");
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["RESERVED"] = "reserved";
})(TransactionStatus || (exports.TransactionStatus = TransactionStatus = {}));
let Transaction = class Transaction {
};
exports.Transaction = Transaction;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Transaction.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "listing_id", type: "uuid" }),
    __metadata("design:type", String)
], Transaction.prototype, "listingId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "offer_id", type: "uuid" }),
    __metadata("design:type", String)
], Transaction.prototype, "offerId", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => offer_entity_1.Offer, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "offer_id", referencedColumnName: "id" }),
    __metadata("design:type", offer_entity_1.Offer)
], Transaction.prototype, "offer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "buyer_id", type: "uuid" }),
    __metadata("design:type", String)
], Transaction.prototype, "buyerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "buyer_id", referencedColumnName: "id" }),
    __metadata("design:type", user_entity_1.User)
], Transaction.prototype, "buyer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "seller_id", type: "uuid" }),
    __metadata("design:type", String)
], Transaction.prototype, "sellerId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false, onDelete: "RESTRICT" }),
    (0, typeorm_1.JoinColumn)({ name: "seller_id", referencedColumnName: "id" }),
    __metadata("design:type", user_entity_1.User)
], Transaction.prototype, "seller", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: TransactionStatus,
        enumName: "transaction_status",
        default: TransactionStatus.RESERVED,
    }),
    __metadata("design:type", String)
], Transaction.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "completed_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: "cancelled_at", type: "timestamptz", nullable: true }),
    __metadata("design:type", Object)
], Transaction.prototype, "cancelledAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: "created_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Transaction.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: "updated_at", type: "timestamptz" }),
    __metadata("design:type", Date)
], Transaction.prototype, "updatedAt", void 0);
exports.Transaction = Transaction = __decorate([
    (0, typeorm_1.Entity)("transactions"),
    (0, typeorm_1.Index)("uq_transactions_one_reserved_per_listing", ["listingId"], {
        unique: true,
        where: `"status" = 'reserved'`,
    }),
    (0, typeorm_1.Check)("ck_transactions_buyer_not_seller", `"buyer_id" <> "seller_id"`)
], Transaction);
//# sourceMappingURL=transaction.entity.js.map