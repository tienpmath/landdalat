import { IsOptional, IsString, MaxLength } from 'class-validator'

export class UpdateAdminNoteDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  adminNote?: string
  updatedBy?: string
}
