"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCategoriesTable1794528000000 = void 0;
const typeorm_1 = require("typeorm");
class CreateCategoriesTable1794528000000 {
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: "categories",
            columns: [
                {
                    name: "id",
                    type: "uuid",
                    isPrimary: true,
                    generationStrategy: "uuid",
                    default: "uuid_generate_v4()",
                },
                {
                    name: "slug",
                    type: "varchar",
                    length: "120",
                    isUnique: true,
                    isNullable: false,
                },
                {
                    name: "name",
                    type: "varchar",
                    length: "120",
                    isNullable: false,
                },
                {
                    name: "description",
                    type: "text",
                    isNullable: true,
                },
                {
                    name: "is_active",
                    type: "boolean",
                    default: true,
                    isNullable: false,
                },
                {
                    name: "created_at",
                    type: "timestamptz",
                    default: "now()",
                },
                {
                    name: "updated_at",
                    type: "timestamptz",
                    default: "now()",
                },
            ],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable("categories");
    }
}
exports.CreateCategoriesTable1794528000000 = CreateCategoriesTable1794528000000;
//# sourceMappingURL=1794528000000-CreateCategoriesTable.js.map