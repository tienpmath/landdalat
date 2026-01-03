import { Module } from '@nestjs/common';
import { AdsService } from './ads.service';
import { AdsController } from './ads.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Ad } from './entities/ad.entity';
import { AdSchema } from './schemas/ads.chema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Ad.name, schema: AdSchema }]),
  ],
  controllers: [AdsController],
  providers: [AdsService]
})
export class AdsModule {}
