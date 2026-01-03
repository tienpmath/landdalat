// src/users/dto/create-user-google.dto.ts
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class CreateUserGoogleDto {
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  avatar?: string;

  @IsOptional()
  @IsString()
  googleId?: string;

  @IsOptional()
  @IsString()
  provider?: string; // e.g. 'google'
   // thêm dòng này
  @IsOptional()
  @IsString()
  accountType?: string; // 'GOOGLE' | 'LOCAL'
}