import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Property, LandLegalType } from './schemas/property.schema';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PostStatus } from './enums/post-status.enum';
import { PropertyStatus } from './enums/property-status.enum';
import { CounterService } from '../counter/counter.service';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name)
    private readonly propertyModel: Model<Property>, private readonly counterService: CounterService,
  ) {}

  /* ================= CREATE ================= */

async create(dto: CreatePropertyDto, userId: string) {

  const { landLegalInfo } = dto; // 🔥 BẮT BUỘC
const propertyNo = await this.counterService.getNextSequence('property') // 🔥 CHECK TRÙNG PHÁP LÝ ĐÚNG NGHIỆP VỤ
  
await this.checkDuplicateLandLegal(dto);

  return this.propertyModel.create({
    ...dto, propertyNo,  
       postedBy: new Types.ObjectId(userId),
  });
}


async checkDuplicateLandLegal(
  dto: Partial<CreatePropertyDto>,
  currentId?: string,
) {
  const { landLegalInfo } = dto

  if (
    !landLegalInfo ||
    !['red_book', 'pink_book'].includes(landLegalInfo.landLegalType)
  ) return

  if (
    !landLegalInfo.mapSheet ||
    !landLegalInfo.lotNumber ||
    !Array.isArray(landLegalInfo.plotNumbers) ||
    landLegalInfo.plotNumbers.length === 0
  ) return

  const mapSheet = String(landLegalInfo.mapSheet).trim()
  const lotNumber = String(landLegalInfo.lotNumber).trim()

  const normalizePlots = (plots: any[]): string[] =>
    [...new Set(
      plots
        .map(p => String(p).trim())
        .filter(Boolean)
    )].sort((a, b) => Number(a) - Number(b))

  const inputPlots = normalizePlots(landLegalInfo.plotNumbers)

  const candidates = await this.propertyModel.find({
    'landLegalInfo.mapSheet': { $in: [mapSheet, Number(mapSheet)] },
    'landLegalInfo.lotNumber': { $in: [lotNumber, Number(lotNumber)] },
    ...(currentId && {
      _id: { $ne: new Types.ObjectId(currentId) },
    }),
  })

  const duplicated = candidates.find(item => {
    if (!Array.isArray(item.landLegalInfo?.plotNumbers)) return false

    const dbPlots = normalizePlots(item.landLegalInfo.plotNumbers)
    if (dbPlots.length !== inputPlots.length) return false

    return dbPlots.every((p, i) => p === inputPlots[i])
  })

  if (duplicated) {
    throw new BadRequestException({
      code: 'LEGAL_DUPLICATED',
      message: 'Trùng pháp lý',
      detail: { mapSheet, lotNumber, plotNumbers: inputPlots },
    })
  }
}


  /* ================= FIND ================= */
async findAll(query: any) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Number(query.limit) || 10)
  const skip = (page - 1) * limit


  // ===== BASE FILTER =====
  const filter: any = {
    isDeleted: { $ne: false },
    isActive: true,
    postStatus: "approved",
  }

  // ===== PHƯỜNG MỚI =====
  if (query.wardNew) {
    filter["location.wardNew"] = query.wardNew
  }

  // ===== PHƯỜNG CŨ =====
  if (query.wardOld) {
    filter["location.wardOld"] = query.wardOld
  }

  // ===== TÊN ĐƯỜNG (KHÔNG DẤU) =====
  if (query.street) {
    filter["location.street"] = query.street
  }
if (query.keyword) {
  filter["title"] = {
    $regex: query.keyword,
    $options: "i",
  }
}

if (query.priceFrom || query.priceTo) {
  filter["pricing.salePrice"] = {}
  if (query.priceFrom) filter["pricing.salePrice"].$gte = +query.priceFrom
  if (query.priceTo) filter["pricing.salePrice"].$lte = +query.priceTo
}
  console.log("FINAL FILTER:", filter)
// 🔥 NGƯỜI ĐĂNG
if (query.postedBy && Types.ObjectId.isValid(query.postedBy)) {
  filter.postedBy = new Types.ObjectId(query.postedBy);
}
const tu = await this.propertyModel.find({
  postedBy: new Types.ObjectId("6950d8df6b79915a346fd2a7"),
}).exec();
console.log("FILTER ttttt:", tu)
  const [items, total] = await Promise.all([
    this.propertyModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    this.propertyModel.countDocuments(filter),
  ])

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  }
}
//myland---

 /* ================= FIND ================= */
async findMyLand(query: any, user: any,) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Number(query.limit) || 10)
  const skip = (page - 1) * limit


  // ===== BASE FILTER =====
  const filter: any = {
    isDeleted: { $ne: false },
    isActive: true,   
    postedBy: new Types.ObjectId(user._id),
  }

  // ===== PHƯỜNG MỚI =====
  if (query.wardNew) {
    filter["location.wardNew"] = query.wardNew
  }

  // ===== PHƯỜNG CŨ =====
  if (query.wardOld) {
    filter["location.wardOld"] = query.wardOld
  }

  // ===== TÊN ĐƯỜNG (KHÔNG DẤU) =====
  if (query.street) {
    filter["location.street"] = query.street
  }
if (query.keyword) {
  filter["title"] = {
    $regex: query.keyword,
    $options: "i",
  }
}

if (query.priceFrom || query.priceTo) {
  filter["pricing.salePrice"] = {}
  if (query.priceFrom) filter["pricing.salePrice"].$gte = +query.priceFrom
  if (query.priceTo) filter["pricing.salePrice"].$lte = +query.priceTo
}
  console.log("FINAL FILTER:", filter)
// 🔥 NGƯỜI ĐĂNG
if (query.postedBy && Types.ObjectId.isValid(query.postedBy)) {
  filter.postedBy = new Types.ObjectId(query.postedBy);
}
const tu = await this.propertyModel.find({
  postedBy: new Types.ObjectId("6950d8df6b79915a346fd2a7"),
}).exec();
console.log("FILTER ttttt:", tu)
  const [items, total] = await Promise.all([
    this.propertyModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    this.propertyModel.countDocuments(filter),
  ])

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  }
}


//danh sách pendding
async findAllPending(query: any) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Number(query.limit) || 10)
  const skip = (page - 1) * limit


  // ===== BASE FILTER =====
  const filter: any = {
    isDeleted: { $ne: false },
    isActive: true,
    postStatus: "pending",
  }

  // ===== PHƯỜNG MỚI =====
  if (query.wardNew) {
    filter["location.wardNew"] = query.wardNew
  }

  // ===== PHƯỜNG CŨ =====
  if (query.wardOld) {
    filter["location.wardOld"] = query.wardOld
  }

  // ===== TÊN ĐƯỜNG (KHÔNG DẤU) =====
  if (query.street) {
    filter["location.street"] = query.street
  }
if (query.keyword) {
  filter["title"] = {
    $regex: query.keyword,
    $options: "i",
  }
}

if (query.priceFrom || query.priceTo) {
  filter["pricing.salePrice"] = {}
  if (query.priceFrom) filter["pricing.salePrice"].$gte = +query.priceFrom
  if (query.priceTo) filter["pricing.salePrice"].$lte = +query.priceTo
}
  console.log("FINAL FILTER:", filter)
// 🔥 NGƯỜI ĐĂNG
if (query.postedBy && Types.ObjectId.isValid(query.postedBy)) {
  filter.postedBy = new Types.ObjectId(query.postedBy);
}
const tu = await this.propertyModel.find({
  postedBy: new Types.ObjectId("6950d8df6b79915a346fd2a7"),
}).exec();
console.log("FILTER ttttt:", tu)
  const [items, total] = await Promise.all([
    this.propertyModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    this.propertyModel.countDocuments(filter),
  ])

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  }
}
//
  async findById(id: string) {
    return this.propertyModel.findById(id);
  }

  //lọc tên đường all
  async getAllStreets() {
  return this.propertyModel.distinct("location.street", {
    "location.street": { $exists: true, $ne: "" },
  //  isActive: true,
   // postStatus: "approved",
  })
}
//hàm xóa
// properties.service.ts
async delete(id: string) {
  const property = await this.propertyModel.findById(id)
console.log("Deleting property:", property)
  if (!property) {
    throw new NotFoundException('Không tìm thấy bất động sản')
  }

  property.isDeleted = true
  property.deletedAt = new Date()

  return property.save()
}
   /* ================= UPDATE ================= */
  async update(
    id: string,
    dto: UpdatePropertyDto,
    user: any,
  ) {
    const property = await this.propertyModel.findById(id);

    if (!property) {
      throw new NotFoundException('Không tìm thấy bất động sản');
    }
console.log("Updating property:", property, "with DTO:", dto, "by user:", user);
    // 🔐 CHECK QUYỀN
    const isOwner =
      property.postedBy?.toString() === user._id?.toString();

    const isAdmin =
      user.role.name === 'SUPER_ADMIN';
console.log("isOwner:", isOwner, "isAdmin:", isAdmin);
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Không có quyền chỉnh sửa tin này');
    }

    // 🔥 CHECK TRÙNG PHÁP LÝ (NẾU CÓ)
    if (dto.landLegalInfo) {
      await this.checkDuplicateLandLegal(dto, id);
    }

    // 🔄 UPDATE
    Object.assign(property, dto);

    await property.save();

    return property;
  }

  //du
async approve(id: string, user: any) {
  if (user.role?.name !== 'SUPER_ADMIN') {
    throw new ForbiddenException('Chỉ admin được duyệt tin');
  }

  const property = await this.propertyModel.findById(id);
  if (!property) {
    throw new NotFoundException('Không tìm thấy tin');
  }

  property.postStatus = PostStatus.APPROVED;
  property.isActive = true;

  return property.save();
}


//sửa ghi chú admin
async updateAdminNote(
  propertyId: string,
  adminNote: string,
  adminId: string,
) {
  const property = await this.propertyModel.findById(propertyId)

  if (!property) {
    throw new NotFoundException('Không tìm thấy bất động sản')
  }

  // 🔒 Chỉ cho phép ghi chú khi chưa duyệt (khuyên dùng)
  // if (property.postStatus === 'approved') {
  //   throw new BadRequestException('Tin đã được duyệt, không thể ghi chú')
  // }

  property.adminNote = adminNote
property.updatedBy = new Types.ObjectId(adminId) // nếu bạn có field này

  await property.save()

  return {
    message: 'Cập nhật ghi chú kiểm duyệt thành công',
    adminNote: property.adminNote,
  }
}
//cập nhật trạng thái đã bán
async updatePropertyStatus(
  propertyId: string,
  status: PropertyStatus,
  adminId: string,
) {
  const property = await this.propertyModel.findById(propertyId)

  if (!property) {
    throw new NotFoundException('Không tìm thấy bất động sản')
  }

  // 🔒 Chỉ cho phép cập nhật khi tin đã duyệt
  if (property.postStatus !== 'approved') {
    throw new BadRequestException(
      'Chỉ được cập nhật trạng thái khi tin đã được duyệt',
    )
  }

  // ⛔ Không cập nhật trùng trạng thái
  if (property.propertyStatus === status) {
    throw new BadRequestException('Trạng thái bất động sản không thay đổi')
  }

  property.propertyStatus = status
  property.updatedBy = new Types.ObjectId(adminId)

  // 🕒 Ghi nhận thời gian theo trạng thái
  if (status === PropertyStatus.SOLD) {
    property.soldAt = new Date()
  }

  if (status === PropertyStatus.RENTED) {
    property.rentedAt = new Date()
  }

  await property.save()

  return {
    message:
      status === PropertyStatus.SOLD
        ? 'Đã đánh dấu bất động sản là ĐÃ BÁN'
        : 'Đã đánh dấu bất động sản là ĐÃ THUÊ',
    propertyStatus: property.propertyStatus,
  }
}

async findByIds(ids: string[]) {
  // 🔥 lọc id hợp lệ trước (rất nên)
  const objectIds = ids
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id))

  if (!objectIds.length) {
    return {
      items: [],
      total: 0,
    }
  }

  const items = await this.propertyModel.find({
    _id: { $in: objectIds },
    isActive: true,
  })

  // 👉 giữ đúng thứ tự user đã yêu thích
  const map = new Map(items.map((i) => [i._id.toString(), i]))
  const ordered = ids.map((id) => map.get(id)).filter(Boolean)

  return {
    items: ordered,
    total: ordered.length,
  }
}
}
export function normalizeText(str = "") {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}