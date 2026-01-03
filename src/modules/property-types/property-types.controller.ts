import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PropertyTypesService } from './property-types.service';
import { CreatePropertyTypeDto } from './dto/create-property-type.dto';
import { UpdatePropertyTypeDto } from './dto/update-property-type.dto';
import { Public } from 'src/decorator/customize';

@Controller('property-types')
export class PropertyTypesController {
  constructor(private readonly propertyTypesService: PropertyTypesService) {}

 
  @Post()  @Public()
  create(@Body() dto: CreatePropertyTypeDto) {
    return this.propertyTypesService.create(dto);
  }

  @Get()  @Public()
  findAll() {
    return this.propertyTypesService.findAll();
  }
  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.propertyTypesService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updatePropertyTypeDto: UpdatePropertyTypeDto) {
  //   return this.propertyTypesService.update(+id, updatePropertyTypeDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.propertyTypesService.remove(+id);
  // }
}
