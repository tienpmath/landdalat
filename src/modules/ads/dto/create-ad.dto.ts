import { IsString, IsNumber, IsOptional, IsArray } from 'class-validator';

export class CreateAdDto {
  @IsString()
  title: string;

  @IsNumber()
  price: number;

  @IsString()
  category: string;

  @IsString()
  location: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  images?: string[];
}
