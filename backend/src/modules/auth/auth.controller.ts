import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { Post, Body } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { HttpCode, HttpStatus } from '@nestjs/common';
import { ValidationPipe } from '@/common/pipes/validation.pipe';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';

@Controller('auth')
export class AuthController{
    constructor(private readonly authService: AuthService){}

    @Post('register')
    register(@Body(new ValidationPipe()) dto: RegisterDto){
        return this.authService.register(dto);
    }

    @Post('verify-email')
    verifyEmail(@Body(new ValidationPipe()) dto: VerifyEmailDto){
        return this.authService.verifyEmail(dto.token);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body(new ValidationPipe()) dto: LoginDto){
        return this.authService.signIn(dto);
    }

    @Post('resend-verification')
    @HttpCode(HttpStatus.OK)
    resendVerification(@Body(new ValidationPipe()) dto: ResendVerificationDto){
        return this.authService.resendVerification(dto.email);
    }
}