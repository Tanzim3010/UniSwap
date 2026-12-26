"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateReportsTable1794528000003 = void 0;
const typeorm_1 = require("typeorm");
class CreateReportsTable1794528000003 {
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: "reports",
            columns: [
                {
                    name: "id",
                    type: "uuid",
                    isPrimary: true,
                    default: "uuid_generate_v4()",
                },
                {
                    name: "reporter_id",
                    type: "uuid",
                },
                {
                    name: "listing_id",
                    type: "uuid",
                    isNullable: true,
                },
                {
                    name: "reported_user_id",
                    type: "uuid",
                    isNullable: true,
                },
                {
                    name: "reason",
                    type: "varchar",
                    isNullable: false,
                },
                {
                    name: "description",
                    type: "text",
                    isNullable: true,
                },
                {
                    name: "status",
                    type: "enum",
                    enum: ["pending", "reviewed", "resolved", "rejected"],
                    default: "'pending'",
                },
                {
                    name: "reviewed_by",
                    type: "uuid",
                    isNullable: true,
                },
                {
                    name: "moderation_note",
                    type: "text",
                    isNullable: true,
                },
                {
                    name: "reviewed_at",
                    type: "timestamptz",
                    isNullable: true,
                },
                {
                    name: "created_at",
                    type: "timestamptz",
                    default: "CURRENT_TIMESTAMP",
                },
            ],
            foreignKeys: [
                {
                    name: "FK_reports_reporter",
                    columnNames: ["reporter_id"],
                    referencedTableName: "users",
                    referencedColumnNames: ["id"],
                    onDelete: "CASCADE",
                },
                {
                    name: "FK_reports_listing",
                    columnNames: ["listing_id"],
                    referencedTableName: "listings",
                    referencedColumnNames: ["id"],
                    onDelete: "CASCADE",
                },
                {
                    name: "FK_reports_reported_user",
                    columnNames: ["reported_user_id"],
                    referencedTableName: "users",
                    referencedColumnNames: ["id"],
                    onDelete: "CASCADE",
                },
                {
                    name: "FK_reports_reviewer",
                    columnNames: ["reviewed_by"],
                    referencedTableName: "users",
                    referencedColumnNames: ["id"],
                    onDelete: "SET NULL",
                },
            ],
            checks: [
                {
                    name: "CHK_reports_target",
                    expression: `num_nonnulls("listing_id", "reported_user_id") = 1`,
                },
            ],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable("reports");
    }
}
exports.CreateReportsTable1794528000003 = CreateReportsTable1794528000003;
//# sourceMappingURL=1794528000003-CreateReportsTable.js.map