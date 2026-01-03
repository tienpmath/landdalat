// import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
// import { PropertiesService } from './properties.service';
// import { CreatePropertyDto } from './dto/create-property.dto';
// import { UpdatePropertyDto } from './dto/update-property.dto';

// @Controller('properties')
// export class PropertiesController {
//   constructor(private readonly propertiesService: PropertiesService) {}

//   @Post()
//   create(@Body() createPropertyDto: CreatePropertyDto) {
//     return this.propertiesService.create(createPropertyDto);
//   }

//   @Get()
//   findAll() {
//     return this.propertiesService.findAll();
//   }

//   @Get(':id')
//   findOne(@Param('id') id: string) {
//     return this.propertiesService.findOne(+id);
//   }

//   @Patch(':id')
//   update(@Param('id') id: string, @Body() updatePropertyDto: UpdatePropertyDto) {
//     return this.propertiesService.update(+id, updatePropertyDto);
//   }

//   @Delete(':id')
//   remove(@Param('id') id: string) {
//     return this.propertiesService.remove(+id);
//   }
// }
import { Controller, Get, Post, Body, Query, Param, Req, UseGuards, Delete, ForbiddenException, Patch } from '@nestjs/common';
import { CreatePropertyDto } from './dto/create-property.dto';
import { PropertiesService } from './properties.service';
import { Public } from 'src/decorator/customize';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/decorator/roles.decorator';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { UpdateAdminNoteDto } from './dto/update-admin-note.dto';
import { PropertyStatus } from './enums/property-status.enum';
import { UpdatePropertyStatusDto } from './dto/Update-property-status.dto';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly service: PropertiesService) {}

  
  @Post()
@UseGuards(JwtAuthGuard)   
  create(@Body() dto: CreatePropertyDto, @Req() req: any,) {
   console.log('Creating property with DTO:', dto, 'by user:', req.user);
    return this.service.create(dto, req.user._id);
  }

  @Get() @Public()
  findAll(@Query() query: any) {
  
    return this.service.findAll(query);
  }
    @Get("myLand") @UseGuards(JwtAuthGuard)   
  findMyLand(@Query() query: any, @Req() req: any) {
  
    return this.service.findMyLand(query, req.user);
  }
  //penđing
    @Get("pending") @Public()
  findAllPending(@Query() query: any) {
   
    return this.service.findAllPending(query);
  }
  // ✅ 1. FAVORITES – ĐẶT LÊN ĐẦU
  @Get('favorites')@Public()
  findFavorites(@Query('ids') ids?: string) {
    if (!ids) {
      return { items: [], total: 0 }
    }

    const list = ids
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)

    return this.service.findByIds(list)
  }
@Get("streets")@Public()
async getStreets() {
  const streets = await this.service.getAllStreets()
  return streets
}
  @Get(':id')@Public()
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }
  // properties.controller.ts
 @UseGuards(JwtAuthGuard)

@Delete(':id')
async deleteProperty(
  @Param('id') id: string,
  @Req() req
) {
  // chỉ ADMIN
  
  return this.service.delete(id)
}
/* ================= EDIT ================= */
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateProperty(
    @Param('id') id: string,
    @Body() dto: UpdatePropertyDto,
    @Req() req: any,
  ) {
    return this.service.update(id, dto, req.user);
  }
  // properties.controller.ts
@Patch(':id/approve')
@UseGuards(JwtAuthGuard)
@Roles('SUPER_ADMIN')
approve(
  @Param('id') id: string,
  @Req() req: any,
) {
  return this.service.approve(id, req.user);
}

// sửa ghi chu
@Patch(':id/admin-note')
@Roles('SUPER_ADMIN')
@UseGuards(JwtAuthGuard)
async updateAdminNote(
  @Param('id') id: string,
  @Body() dto: UpdateAdminNoteDto,
  @Req() req,
) {
  const kq= await this.service.updateAdminNote(
    id,
    dto.adminNote,
    req.user._id,
  )
  
  return kq;
}
//đánh dấu đã bán
@Patch(':id/status')
@Roles('SUPER_ADMIN')
@UseGuards(JwtAuthGuard)
updatePropertyStatus(
  @Param('id') id: string,
  @Body() dto: UpdatePropertyStatusDto,
  @Req() req,
) {
  console.log('Updating property status with DTO:', dto);
  return this.service.updatePropertyStatus(
    id,
    dto.propertyStatus,
    req.user._id,
  )
}



}
