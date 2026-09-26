import mongoose, { Document, Schema } from "mongoose";

export interface IArticle extends Document {
  title: string;
  category: string;
  status?: "published" | "draft" | "review";
  author: string;
  publishDate?: Date;
  views?: number;
  content?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema: Schema<IArticle> = new Schema<IArticle>(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    status: {
      type: String,
      enum: ["published", "draft", "review"],
      default: "draft",
    },
    author: { type: String, required: true },
    publishDate: { type: Date },
    views: { type: Number, default: 0 },
    content: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IArticle>("Article", ArticleSchema);