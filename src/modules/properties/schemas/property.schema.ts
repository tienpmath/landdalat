import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PropertyStatus } from '../enums/property-status.enum';

/* =====================================================
   ENUM NGHIỆP VỤ
===================================================== */


export enum PostStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum PlanningType {
  VILLA = 'villa',
  SEMI_DETACHED = 'semi',
  ISOLATED = 'isolated',
  TOWNHOUSE = 'townhouse',
  SHOP_HOUSE = 'shophouse',
  FREE = 'free',
}

export enum LocationPositionType {
  MAIN_ROAD = 'main_road',
  ALLEY_FRONT = 'alley_front',
  CAR_ALLEY = 'car_alley',
}

export enum ParkingType {
  NONE = 'none',
  OUTDOOR = 'outdoor',
  GARAGE = 'garage',
  BASEMENT = 'basement',
}

export enum AmenityType {
  MARKET = 'market',
  SCHOOL = 'school',
  PARK = 'park',
  HOSPITAL = 'hospital',
  ENTERTAINMENT = 'entertainment',
  SUPERMARKET = 'supermarket',
  TOURIST_AREA = 'tourist',
  OPEN_VIEW = 'open_view',
  PANORAMIC_VIEW = 'panoramic_view',
}

export enum ResidentialType {
  URBAN = 'urban',
  RURAL = 'rural',
  AGRICULTURAL = 'agricultural',
}

export enum LandLegalType {
  RED_BOOK = 'red_book',
  PINK_BOOK = 'pink_book',
  VI_BANG = 'vi_bang',
  HANDWRITTEN = 'handwritten',
}
export enum HouseType {
  NHA_PHO_LIEN_KE = 'nha_pho_lien_ke',   // Nhà phố liền kề
  NHA_PHO_DOC_LAP = 'nha_pho_doc_lap',   // Nhà phố độc lập
  BIET_THU = 'biet_thu',                 // Biệt thự
  SHOPHOUSE = 'shophouse',               // Nhà phố thương mại
  CAN_HO = 'can_ho',                     // Căn hộ
}
export enum BuildingStructureType {
  BE_TONG_COT_THEP = 'be_tong_cot_thep', // Bê tông cốt thép
  KET_CAU_THEP = 'ket_cau_thep',         // Kết cấu thép
  NHA_GO = 'nha_go',                     // Nhà gỗ
  NHA_CAP_4 = 'nha_cap_4',               // Nhà cấp 4
}
export enum HouseDirection {
  DONG = 'dong',
  TAY = 'tay',
  NAM = 'nam',
  BAC = 'bac',
  DONG_BAC = 'dong_bac',
  TAY_BAC = 'tay_bac',
  DONG_NAM = 'dong_nam',
  TAY_NAM = 'tay_nam',
}
export enum FurnishingType {
  CAO_CAP = 'cao_cap',   // Nội thất cao cấp
  DAY_DU = 'day_du',     // Nội thất đầy đủ
  CO_BAN = 'co_ban',     // Nội thất cơ bản
  TRONG = 'trong',       // Nhà trống
}
export enum LandType {
  DAT_THO_CU = 'dat_tho_cu',             // Cách gọi phổ biến
  DAT_O_DO_THI = 'dat_o_do_thi',         // ODT
  DAT_O_NONG_THON = 'dat_o_nong_thon',   // ONT
  DAT_NONG_NGHIEP = 'dat_nong_nghiep',   // Đất nông nghiệp
  DAT_KHAC = 'dat_khac',                 // Đất khác
}
export enum CategoryCode {
  SELL = 'sell',
  RENT = 'rent',
}

export enum PropertyTypeCode {
  LAND = 'land',
  HOUSE = 'house',
  APARTMENT = 'apartment',
  HOTEL = 'hotel',
}
/* =====================================================
   PROPERTY SCHEMA
===================================================== */

@Schema({ timestamps: true })
export class Property extends Document {

  /* ===== CƠ BẢN ===== */

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

@Prop({ enum: CategoryCode, required: true, index: true })
categoryCode: CategoryCode;

@Prop({ enum: PropertyTypeCode, required: true, index: true })
propertyTypeCode: PropertyTypeCode;

  @Prop({ enum: PropertyStatus, default: PropertyStatus.FOR_SALE })
  propertyStatus: PropertyStatus;

  @Prop({ enum: PostStatus, default: PostStatus.PENDING })
  postStatus: PostStatus;

  /* ===== DIỆN TÍCH & GIÁ ===== */

  @Prop({ required: true })
  area: number;

  @Prop({
    type: {
      salePrice: Number,
      rentPrice: Number,
      pricePerM2: Number,
    },
  })
  pricing?: {
    salePrice?: number;
    rentPrice?: number;
    pricePerM2?: number;
  };

  /* ===== ĐỊA CHỈ ===== */

  @Prop({
    type: {
      province: { type: String, required: true, index: true },
      city: { type: String, required: true, index: true },
      wardNew: { type: String, required: true, index: true },
      wardOld: String,
      street: String,
      houseNumber: String,
    },
    required: true,
  })
  location: {
    province: string;
    city: string;
    wardNew: string;
    wardOld?: string;
    street?: string;
    houseNumber?: string;
  };

  /* ===== VỊ TRÍ ===== */

  @Prop({ type: [String], enum: LocationPositionType, default: [] })
  locationPositions: LocationPositionType[];

  /* ===== QUY HOẠCH ===== */

  @Prop({ type: String, enum: PlanningType })
  planningType?: PlanningType;

  /* ===== HÌNH ẢNH ===== */

  @Prop({ type: [String], default: [] })
  images: string[];
  /* ===== HÌNH SỔ ===== */

  @Prop({ type: [String], default: [] })
  legalImages: string[];

 /* ==== THÔNG TIN NHÀ ==== */
@Prop({
  type: {
    /* --- PHÂN LOẠI --- */
    loaiHinhNhaO: {
      type: String,
      enum: HouseType,           // Nhà phố liền kề, biệt thự...
    },

    /* --- KÍCH THƯỚC --- */
    dienTichXayDung: Number,         // Diện tích xây nhà trên đất
    dienTichSuDung: Number,      // Diện tích sử dụng (m²)

    matTien: Number,             // Mặt tiền (m)
    matHau: Number,              // Mặt hậu (m)
    chieuSau: Number,            // Chiều sâu / chiều dài (m)
    noHau: Boolean,              // Có nở hậu không

    /* --- CÔNG NĂNG --- */
    soTang: Number,
    soPhongNgu: Number,
    soPhongTam: Number,
    soPhongKhach: Number,
    soPhongBep: Number,

    soBanCong: Number,
    coThangMay: Boolean,

    /* --- XÂY DỰNG --- */
    namXayDung: Number,
  
    /* --- KẾT CẤU / HƯỚNG / NỘI THẤT --- */
    ketCau: {
      type: String,
      enum: BuildingStructureType,
    },

    huongCuaChinh: {
      type: String,
      enum: HouseDirection,      // Hướng cửa chính
    },

    huongBanCong: {
      type: String,
      enum: HouseDirection,
    },

    noiThat: {
      type: String,
      enum: FurnishingType,      // Cao cấp / đầy đủ / cơ bản / trống
    },
  },
})
houseInfo?: {
  loaiHinhNhaO?: HouseType;

  dienTichXayDung?: number;
  dienTichSuDung?: number;

  matTien?: number;
  matHau?: number;
  chieuSau?: number;
  noHau?: boolean;

  soTang?: number;
  soPhongNgu?: number;
  soPhongTam?: number;
  soPhongKhach?: number;
  soPhongBep?: number;

  soBanCong?: number;
  coThangMay?: boolean;

  namXayDung?: number;
  

  ketCau?: BuildingStructureType;
  huongCuaChinh?: HouseDirection;
  huongBanCong?: HouseDirection;
  noiThat?: FurnishingType;
};


  /* ===== THÔNG TIN ĐẤT ===== */
@Prop({
  type: {
    /* --- LOẠI HÌNH ĐẤT --- */
    loaiHinhDat: {
      type: String,
      enum: LandType,           // Thổ cư, ODT, ONT, NN, khác
    },

    /* --- DIỆN TÍCH --- */
    dienTichDat: Number,        // Tổng diện tích đất (m²)
    dienTichSuDung: Number,    
    dienTichDatThoCu: Number,      // Diện tích đất thổ cư / đất ở (m²)
dienTichDatNongNghiep: Number, // Diện tích đất nông nghiệp (m²)

    matTien: Number,            // Mặt tiền (m)
    matHau: Number,             // Mặt hậu (m)
    chieuSau: Number,           // Chiều sâu / chiều dài (m)
    noHau: Boolean,             // Nở hậu

    /* --- HƯỚNG ĐẤT --- */
    huongDat: {
      type: [String],
      enum: HouseDirection,     // Có thể nhiều hướng
      default: [],
    },

    /* --- HẠ TẦNG --- */
    chieuRongDuong: Number,     // Đường trước đất (m)

    viTri: {
      type: String,
      enum: LocationPositionType, // Mặt tiền, hẻm xe hơi...
    },

    xeHoiVaoDuoc: Boolean,

    /* --- ĐẤT KHÁC --- */
    dienTichDatKhac: Number,
    mucDichDatKhac: String,
  },
})
landInfo?: {
  loaiHinhDat?: LandType;

  dienTichDat?: number;
  dienTichSuDung?: number;

  dienTichDatThoCu?: number,      // Diện tích đất thổ cư / đất ở (m²)
dienTichDatNongNghiep?: number, // Diện tích đất nông nghiệp (m²)

  matTien?: number;
  matHau?: number;
  chieuSau?: number;
  noHau?: boolean;

  huongDat?: HouseDirection[];

  chieuRongDuong?: number;
  viTri?: LocationPositionType;
  xeHoiVaoDuoc?: boolean;

  dienTichDatKhac?: number;
  mucDichDatKhac?: string;
};


@Prop({
  type: {
    landLegalType: {
      type: String,
      enum: LandLegalType,
    },
    mapSheet: String,
    lotNumber: String,
    plotNumbers: [String],
  },
})
landLegalInfo?: {
  landLegalType?: LandLegalType;
  mapSheet?: string;
  lotNumber?: string;
  plotNumbers?: string[];
};
  /* ===== ĐỖ XE ===== */

  @Prop({
    type: {
      hasParking: Boolean,
      parkingType: { type: String, enum: ParkingType },
      carCapacity: Number,
    },
  })
  parking?: {
    hasParking?: boolean;
    parkingType?: ParkingType;
    carCapacity?: number;
  };

  /* ===== TIỆN ÍCH ===== */

  @Prop({ type: [String], enum: AmenityType, default: [] })
  amenities: AmenityType[];

  /* ===== CHỦ NHÀ ===== */

  @Prop({
    type: {
      fullName: { type: String, required: true },
      phones: { type: [String], required: true },
    },
    required: true,
  })
  ownerInfo: {
    fullName: string;
    phones: string[];
  };

  /* ===== BẢN ĐỒ ===== */

  @Prop({
    type: {
      lat: Number,
      lng: Number,
      googleMapUrl: String,
    },
  })
  map?: {
    lat: number;
    lng: number;
    googleMapUrl?: string;
  };

  /* ===== SYSTEM / MARKETPLACE ===== */

  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  owner: Types.ObjectId;
@Prop({ type: Types.ObjectId, ref: 'User', index: true })
postedBy: Types.ObjectId;
  @Prop({ default: 0 })
  viewCount: number;

  @Prop({ default: false })
  isVip: boolean;

  @Prop({ default: false })
  isFeatured: boolean;

  @Prop({ default: true })
  isActive: boolean;

    @Prop({ default: false })
  isDeleted: boolean

  @Prop({ default: null })
  deletedAt?: Date
  @Prop()
  expiredAt?: Date;
  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
updatedBy?: Types.ObjectId;
  @Prop({ type: String, trim: true, default: null })
adminNote?: string

@Prop({ type: Date, default: null })
soldAt?: Date

@Prop({ type: Date, default: null })
rentedAt?: Date
@Prop({
  type: Number,
  required: true,
  unique: true,
  index: true,
})
propertyNo: number; // mã số BĐS
}

/* ================= FACTORY ================= */

export const PropertySchema = SchemaFactory.createForClass(Property);

/* ================= INDEX ================= */

PropertySchema.index({ title: 'text', description: 'text' });
PropertySchema.index({ categoryCode: 1, propertyTypeCode: 1 });
PropertySchema.index({ 'pricing.salePrice': 1 });
PropertySchema.index({ area: 1 });
PropertySchema.index({ 'landLegalInfo.mapSheet': 1, 'landLegalInfo.lotNumber': 1 });
PropertySchema.index({ isDeleted: 1 });
/* ================= HOOK ================= */

// 🔥 Tự động tính giá / m² + hạn tin
PropertySchema.pre('save', function (next) {
  if (this.pricing?.salePrice && this.area) {
    this.pricing.pricePerM2 = Math.round(
      this.pricing.salePrice / this.area,
    );
  }

  if (!this.expiredAt) {
    const days = this.isVip ? 30 : 15;
    this.expiredAt = new Date(Date.now() + days * 86400000);
  }

  next();
});
