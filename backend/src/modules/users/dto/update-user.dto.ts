import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    ValidateIf,
    IsUrl,
} from "class-validator";


export class UpdateUserDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    displayName?: string;

    @ValidateIf((user) => user.newPassword !== undefined)
    @IsString()
    @IsNotEmpty()
    currentPassword?: string;

    @ValidateIf((user) => user.currentPassword !== undefined)
    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(100)
    newPassword?: string;


    @ValidateIf((_obj, value) => value !== undefined && value !== null)
    @IsUrl({ protocols: ["http", "https"], require_protocol: true })
    avatarUrl?: string | null;
}