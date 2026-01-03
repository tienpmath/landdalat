import { IsString, IsOptional } from 'class-validator';

export class LocationDto {
  @IsString()
  province: string;

  @IsString()
  city: string;

  @IsString()
  wardNew: string;

  @IsOptional()
  @IsString()
  wardOld?: string;

  @IsOptional()
  @IsString()
  street?: string;

  @IsOptional()
  @IsString()
  houseNumber?: string;
}
