import mongoose, { Document, Schema } from "mongoose";

export interface IAbout extends Document {
  shortDescription: string;
  description1: string;
  description2: string;
  // imageUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const AboutSchema: Schema<IAbout> = new Schema<IAbout>({
  shortDescription: { type: String, required: true },
  description1: { type: String, required: true },
  description2: { type: String, required: true },
  // imageUrl: { type: String },
},{timestamps:true});

export default mongoose.model<IAbout>("About", AboutSchema);