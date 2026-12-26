"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUsers1794460148924 = void 0;
const typeorm_1 = require("typeorm");
class CreateUsers1794460148924 {
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'users',
            columns: [
                {
                    name: "id",
                    type: "uuid",
                    isPrimary: true,
                    generationStrategy: "uuid",
                    default: "uuid_generate_v4()",
                },
                {
                    name: "email",
                    type: "varchar",
                    isUnique: true,
                    isNullable: false,
                },
                {
                    name: "password_hash",
                    type: "varchar",
                    isNullable: false,
                },
                {
                    name: "display_name",
                    type: "varchar",
                    isNullable: false,
                },
                {
                    name: "role",
                    type: "enum",
                    enum: ['USER', 'ADMIN'],
                    default: "'USER'",
                },
                {
                    name: "status",
                    type: "enum",
                    enum: ["PENDING", "ACTIVE", "SUSPENDED"],
                    default: "'PENDING'",
                },
                {
                    name: "is_verified",
                    type: "boolean",
                    default: false,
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
        }), true);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('users', true);
        await queryRunner.query('DROP TYPE IF EXISTS "user_status_enum"');
        await queryRunner.query('DROP TYPE IF EXISTS "user_role_enum"');
    }
}
exports.CreateUsers1794460148924 = CreateUsers1794460148924;
//# sourceMappingURL=1794460148924-CreateUsers.js.map