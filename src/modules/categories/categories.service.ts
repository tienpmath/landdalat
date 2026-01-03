import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
 constructor(
    @InjectModel(Category.name)
    private categoryModel: Model<Category>,
  ) {}

  create(dto: CreateCategoryDto) {
    return this.categoryModel.create(dto);
  }

  findAll() {
    return this.categoryModel
      .find({ isActive: true })
      .sort({ order: 1 });
  }

  findByCode(code: string) {
    return this.categoryModel.findOne({ code, isActive: true });
  }

  update(id: string, dto: UpdateCategoryDto) {
    return this.categoryModel.findByIdAndUpdate(id, dto, { new: true });
  
  }
}
