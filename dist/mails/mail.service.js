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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let MailService = class MailService {
    async sendVerificationEmail(email, token) {
        const host = process.env.MAILER_HOST?.trim();
        const port = Number(process.env.MAILER_PORT);
        const user = process.env.MAILER_USER?.trim();
        const password = process.env.MAILER_PASSWORD;
        const from = process.env.MAILER_FROM?.trim();
        const secureValue = process.env.MAILER_SECURE?.trim().toLowerCase();
        const missingSettings = [
            ['MAILER_HOST', host],
            ['MAILER_PORT', process.env.MAILER_PORT],
            ['MAILER_USER', user],
            ['MAILER_PASSWORD', password],
            ['MAILER_FROM', from],
        ]
            .filter(([, value]) => !value)
            .map(([name]) => name);
        if (missingSettings.length > 0 ||
            !Number.isInteger(port) ||
            port <= 0) {
            const missing = missingSettings.length
                ? missingSettings.join(', ')
                : 'a valid MAILER_PORT';
            throw new common_1.InternalServerErrorException(`Email service is not configured. Set ${missing}.`);
        }
        if (secureValue && secureValue !== 'true' && secureValue !== 'false') {
            throw new common_1.InternalServerErrorException('MAILER_SECURE must be true or false.');
        }
        const transporter = nodemailer.createTransport({
            host,
            port,
            secure: secureValue ? secureValue === 'true' : port === 465,
            auth: { user, pass: password },
        });
        try {
            await transporter.sendMail({
                from,
                to: email,
                subject: 'Verify your UniSwap email',
                text: `Your verification token is:\n\n${token}\n\nThis token expires in 15 minutes.`,
            });
        }
        catch (error) {
            console.error('Error sending verification email:', error);
            throw new common_1.InternalServerErrorException('Could not send verification email');
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = __decorate([
    (0, common_1.Injectable)()
], MailService);
//# sourceMappingURL=mail.service.js.map