import {
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    ValidateIf,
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
}