import { Injectable } from '@nestjs/common';
import { CreatePropertyTypeDto } from './dto/create-property-type.dto';
import { UpdatePropertyTypeDto } from './dto/update-property-type.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PropertyType } from './entities/property-type.entity';

@Injectable()
export class PropertyTypesService {
constructor(
    @InjectModel(PropertyType.name)
    private model: Model<PropertyType>,
  ) {}

  create(dto: CreatePropertyTypeDto) {
    return this.model.create(dto);
  }

  findAll() {
    return this.model.find({ isActive: true }).sort({ order: 1 });
  }

  findByCode(code: string) {
    return this.model.findOne({ code, isActive: true });
  }
}
