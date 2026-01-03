import { Type } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsBoolean,
  ArrayMinSize,
  IsMongoId,
} from 'class-validator';

import {
  PostStatus,
  PlanningType,
  LocationPositionType,
  ParkingType,
  AmenityType,
  ResidentialType,
  LandLegalType,
  BuildingStructureType,
  FurnishingType,
  HouseDirection,
  HouseType,
  LandType,
} from '../schemas/property.schema';
import { PropertyStatus } from '../enums/property-status.enum';

/* =====================================================
   SUB DTO
===================================================== */

class LocationDto {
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

class OwnerInfoDto {
  @IsString()
  fullName: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  phones: string[];
}

class PricingDto {
  @IsOptional()
  @IsNumber()
  salePrice?: number;

  @IsOptional()
  @IsNumber()
  rentPrice?: number;
}

class LandResidentialInfoDto {
  @IsOptional()
  @IsNumber()
  residentialArea?: number;

  @IsOptional()
  @IsEnum(ResidentialType)
  residentialType?: ResidentialType;
}
class HouseInfoDto {
  @IsOptional()
  @IsEnum(HouseType)
  loaiHinhNhaO?: HouseType;

  @IsOptional()
  @IsNumber()
  dienTichXayDung?: number;

  @IsOptional()
  @IsNumber()
  dienTichSuDung?: number;

  @IsOptional()
  @IsNumber()
  matTien?: number;

  @IsOptional()
  @IsNumber()
  matHau?: number;

  @IsOptional()
  @IsNumber()
  chieuSau?: number;

  @IsOptional()
  @IsBoolean()
  noHau?: boolean;

  @IsOptional()
  @IsNumber()
  soTang?: number;

  @IsOptional()
  @IsNumber()
  soPhongNgu?: number;

  @IsOptional()
  @IsNumber()
  soPhongTam?: number;

  @IsOptional()
  @IsNumber()
  soPhongKhach?: number;

  @IsOptional()
  @IsNumber()
  soPhongBep?: number;

  @IsOptional()
  @IsNumber()
  soBanCong?: number;

  @IsOptional()
  @IsBoolean()
  coThangMay?: boolean;

  @IsOptional()
  @IsNumber()
  namXayDung?: number;

  @IsOptional()
  @IsEnum(BuildingStructureType)
  ketCau?: BuildingStructureType;

  @IsOptional()
  @IsEnum(HouseDirection)
  huongCuaChinh?: HouseDirection;

  @IsOptional()
  @IsEnum(HouseDirection)
  huongBanCong?: HouseDirection;

  @IsOptional()
  @IsEnum(FurnishingType)
  noiThat?: FurnishingType;
}

class LandInfoDto {
  @IsOptional()
  @IsEnum(LandType)
  loaiHinhDat?: LandType;

  @IsOptional()
  @IsNumber()
  dienTichDat?: number;

  @IsOptional()
  @IsNumber()
  dienTichSuDung?: number;

  @IsOptional()
  @IsNumber()
  dienTichDatThoCu?: number;

  @IsOptional()
  @IsNumber()
  dienTichDatNongNghiep?: number;

  @IsOptional()
  @IsNumber()
  matTien?: number;

  @IsOptional()
  @IsNumber()
  matHau?: number;

  @IsOptional()
  @IsNumber()
  chieuSau?: number;

  @IsOptional()
  @IsBoolean()
  noHau?: boolean;

  @IsOptional()
  @IsArray()
  @IsEnum(HouseDirection, { each: true })
  huongDat?: HouseDirection[];

  @IsOptional()
  @IsNumber()
  chieuRongDuong?: number;

  @IsOptional()
  @IsEnum(LocationPositionType)
  viTri?: LocationPositionType;

  @IsOptional()
  @IsBoolean()
  xeHoiVaoDuoc?: boolean;

  @IsOptional()
  @IsNumber()
  dienTichDatKhac?: number;

  @IsOptional()
  @IsString()
  mucDichDatKhac?: string;
}


class LandLegalInfoDto {
  @IsEnum(LandLegalType)
  landLegalType: LandLegalType;

  @IsOptional()
  @IsString()
  mapSheet?: string;

  @IsOptional()
  @IsString()
  lotNumber?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  plotNumbers?: string[];
}

class ParkingDto {
  @IsOptional()
  @IsBoolean()
  hasParking?: boolean;

  @IsOptional()
  @IsEnum(ParkingType)
  parkingType?: ParkingType;

  @IsOptional()
  @IsNumber()
  carCapacity?: number;
}

class MapDto {
  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  googleMapUrl?: string;
}

/* =====================================================
   CREATE PROPERTY DTO – FINAL
===================================================== */

export class CreatePropertyDto {

  /* ===== BẮT BUỘC ===== */

  @IsString()
  title: string;

  @IsString()
  categoryCode: string;        // sell | rent

  @IsString()
  propertyTypeCode: string;    // land | house | apartment

  @IsNumber()
  area: number;

  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;
  
  @IsOptional()
  owner?: string;

@IsOptional()
  postedBy?: string;

  @ValidateNested()
  @Type(() => OwnerInfoDto)
  ownerInfo: OwnerInfoDto;

  /* ===== TUỲ CHỌN ===== */

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(PropertyStatus)
  propertyStatus?: PropertyStatus;

  @IsOptional()
  @IsEnum(PostStatus)
  postStatus?: PostStatus;

  @IsOptional()
  @ValidateNested()
  @Type(() => PricingDto)
  pricing?: PricingDto;

  @IsOptional()
  @IsArray()
  @IsEnum(LocationPositionType, { each: true })
  locationPositions?: LocationPositionType[];

  @IsOptional()
  @IsEnum(PlanningType)
  planningType?: PlanningType;

  /* ===== HÌNH ẢNH ===== */

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  
  /* ===== HÌNH ẢNH PHÁP LÝ ===== */

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  legalImages?: string[];


 /* ===== Nhà ===== */

  @IsOptional()
  @ValidateNested()
  @Type(() => HouseInfoDto)

   houseInfo?: HouseInfoDto;
  /* ===== ĐẤT ===== */

  @IsOptional()
  @ValidateNested()
  @Type(() => LandInfoDto)
  landInfo?: LandInfoDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => LandLegalInfoDto)
  landLegalInfo?: LandLegalInfoDto;

  /* ===== ĐỖ XE ===== */

  @IsOptional()
  @ValidateNested()
  @Type(() => ParkingDto)
  parking?: ParkingDto;

  /* ===== TIỆN ÍCH ===== */

  @IsOptional()
  @IsArray()
  @IsEnum(AmenityType, { each: true })
  amenities?: AmenityType[];

  /* ===== BẢN ĐỒ ===== */

  @IsOptional()
  @ValidateNested()
  @Type(() => MapDto)
  map?: MapDto;
}
