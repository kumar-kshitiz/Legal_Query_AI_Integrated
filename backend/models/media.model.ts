import mongoose, { Document, Schema } from "mongoose";

export interface IMedia extends Document {
  filename: string;
  url: string;
  type: "image" | "video" | "document";
  size?: number;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema: Schema<IMedia> = new Schema<IMedia>(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    type: {
      type: String,
      enum: ["image", "video", "document"],
      required: true,
    },
    size: { type: Number },
  },
  { timestamps: true }
);

export default mongoose.model<IMedia>("Media", MediaSchema);