import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './schemas/product.chema';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import aqp from 'api-query-params';
import { createSlug } from 'src/helpers/util';
import { UpdateCompanyDto } from 'src/companies/dto/update-company.dto';
import { IUser } from 'src/users/users.interface';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private productModel: Model<Product>,
  ) {}

  //create
  async create(createProductDto: CreateProductDto) {
    const slugName = await createSlug(createProductDto.name);
    createProductDto.slug = slugName;

    console.log(createProductDto);

    const user = await this.productModel.create(createProductDto);

    return {
      _id: user._id,
    };
  }

  async findAllAdmin(
    email: string,
    query: string,
    current: number,
    pageSize: number,
  ) {
    const { filter, sort } = aqp(query);
    if (filter.current) delete filter.current;
    if (filter.pageSize) delete filter.pageSize;
    filter.email = email;
    if (!current) current = 1;
    if (!pageSize) pageSize = 10;

    const totalItems = (await this.productModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / pageSize);

    const skip = (current - 1) * pageSize;

    const results = await this.productModel
      .find(filter)
      .limit(pageSize)
      .skip(skip)
      .select('-password')
      .sort({createdAt:-1});

    return {
      meta: {
        current: current, //trang hiện tại
        pageSize: pageSize, //số lượng bản ghi đã lấy
        pages: totalPages, //tổng số trang với điều kiện query
        total: totalItems, // tổng số phần tử (số bản ghi)
      },
      results, //kết quả query
    };
  }

  async findAll(query: string, current: number, pageSize: number) {
    const { filter, sort } = aqp(query);
    if (filter.current) delete filter.current;
    if (filter.pageSize) delete filter.pageSize;
    if (!current) current = 1;
    if (!pageSize) pageSize = 10;

    const totalItems = (await this.productModel.find(filter)).length;
    const totalPages = Math.ceil(totalItems / pageSize);

    const skip = (current - 1) * pageSize;

    const results = await this.productModel
      .find(filter)
      .limit(pageSize)
      .skip(skip)
      .select('-password')
      .sort({createdAt:-1});

    return {
      meta: {
        current: current, //trang hiện tại
        pageSize: pageSize, //số lượng bản ghi đã lấy
        pages: totalPages, //tổng số trang với điều kiện query
        total: totalItems, // tổng số phần tử (số bản ghi)
      },
      results, //kết quả query
    };
  }

  async findOne(id: number) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`not found company with id=${id}`);
    }

    return await this.productModel.findById(id);
  }
  async findSlugOne(slug: string) {
    return await this.productModel.findOne({ slug });
  }

    async update(id: string, UpdateProductDto: UpdateCompanyDto, user: IUser) {
      return await this.productModel.updateOne(
        { _id: id },
        {
          ...UpdateProductDto,
          updatedBy: {
            _id: user._id,
            email: user.email
          }
        }
      )
  
    }

  // update(id: number, updateProductDto: UpdateProductDto) {
  //   return `This action updates a #${id} product`;
  // }

   remove(id: number) {
    return `This action removes a #${id} product`;
   }
}
