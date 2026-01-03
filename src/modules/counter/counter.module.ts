import { Module } from '@nestjs/common';
import { CounterService } from './counter.service';

import { Counter, CounterSchema } from './schemas/counter.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
    imports: [
    MongooseModule.forFeature([
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  providers: [CounterService],
  exports: [CounterService], // 🔥 BẮT BUỘC
 

})
export class CounterModule {}
