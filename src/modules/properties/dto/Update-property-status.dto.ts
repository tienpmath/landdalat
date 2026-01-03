import { IsEnum } from "class-validator"
import { PropertyStatus } from "../enums/property-status.enum"

export class UpdatePropertyStatusDto {
  @IsEnum(PropertyStatus)
  propertyStatus: PropertyStatus
}
