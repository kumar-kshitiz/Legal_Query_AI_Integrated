import mongoose, { Document, Schema } from "mongoose";

export interface IPage extends Document {
  title: string;
  slug: string;
  content?: string;
  lastUpdated?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PageSchema: Schema<IPage> = new Schema<IPage>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String },
    lastUpdated: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model<IPage>("Page", PageSchema);