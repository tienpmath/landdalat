import { Injectable } from '@nestjs/common';
import { CreateAdDto } from './dto/create-ad.dto';
import { UpdateAdDto } from './dto/update-ad.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ad } from './entities/ad.entity';

@Injectable()
export class AdsService {
  constructor(@InjectModel(Ad.name) private adModel: Model<Ad>) {}

  create(dto: CreateAdDto) {
    return this.adModel.create(dto);
  }

  findAll(query: any) {
    const { category, location } = query;
    return this.adModel.find({
      ...(category && { category }),
      ...(location && { location }),
    }).sort({ createdAt: -1 });
  }

  findOne(id: string) {
    return this.adModel.findById(id);
  }



  update(id: number, updateAdDto: UpdateAdDto) {
    return `This action updates a #${id} ad`;
  }

  remove(id: number) {
    return `This action removes a #${id} ad`;
  }
}
