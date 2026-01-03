// dto/query-property.dto.ts
import { IsOptional, IsNumber, IsString, IsBoolean } from 'class-validator';

export class QueryPropertyDto {

  @IsOptional() @IsString()
  keyword?: string;

  @IsOptional() @IsString()
  categoryCode?: string;

  @IsOptional() @IsString()
  propertyTypeCode?: string;

  @IsOptional() @IsNumber()
  minPrice?: number;

  @IsOptional() @IsNumber()
  maxPrice?: number;

  @IsOptional() @IsNumber()
  minArea?: number;

  @IsOptional() @IsNumber()
  maxArea?: number;

  @IsOptional() @IsBoolean()
  isVip?: boolean;

  @IsOptional() @IsBoolean()
  isFeatured?: boolean;

  @IsOptional() @IsNumber()
  page?: number;

  @IsOptional() @IsNumber()
  limit?: number;
}
