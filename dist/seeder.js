"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const bcrypt = __importStar(require("bcrypt"));
const typeorm_1 = require("typeorm");
const database_config_1 = __importDefault(require("./config/database.config"));
const role_enum_1 = require("./common/enums/role.enum");
const user_status_enum_1 = require("./common/enums/user-status.enum");
const user_entity_1 = require("./modules/users/entities/user.entity");
async function seedAdmin() {
    const dataSource = new typeorm_1.DataSource(database_config_1.default);
    await dataSource.initialize();
    try {
        const repository = dataSource.getRepository(user_entity_1.User);
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        if (!email || !password) {
            throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env');
        }
        const existingAdmin = await repository.findOne({
            where: { email },
        });
        if (existingAdmin) {
            console.log('Admin already exists:', email);
            return;
        }
        const passwordHash = await bcrypt.hash(password, 12);
        await repository.save(repository.create({
            email,
            passwordHash,
            displayName: 'Admin',
            role: role_enum_1.Role.ADMIN,
            status: user_status_enum_1.UserStatus.ACTIVE,
            isVerified: true,
        }));
        console.log('Admin user created successfully:', email);
    }
    finally {
        await dataSource.destroy();
    }
}
seedAdmin().catch((error) => {
    console.error('Admin seeding failed:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=seeder.js.map