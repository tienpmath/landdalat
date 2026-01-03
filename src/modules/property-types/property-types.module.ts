import { Module } from '@nestjs/common';
import { PropertyTypesService } from './property-types.service';
import { PropertyTypesController } from './property-types.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { PropertyType } from './entities/property-type.entity';
import { PropertyTypeSchema } from './schemas/property-type.schema';

@Module({
 imports: [
    MongooseModule.forFeature([
      { name: PropertyType.name, schema: PropertyTypeSchema },
    ]),
  ],
  controllers: [PropertyTypesController],
  providers: [PropertyTypesService],
  exports: [PropertyTypesService], // 
})
export class PropertyTypesModule {}
