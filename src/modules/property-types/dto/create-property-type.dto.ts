import { IsString, IsOptional } from "class-validator";

export class CreatePropertyTypeDto {

  @IsString()
  code: string;

  @IsString()
  name: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  supportedCategories?: string[];
}
