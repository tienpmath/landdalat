import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Ad extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true })
  location: string;

  @Prop()
  description: string;

  @Prop({ type: [String] })
  images: string[];

  @Prop({ default: false })
  isVip: boolean;
}

export const AdSchema = SchemaFactory.createForClass(Ad);
