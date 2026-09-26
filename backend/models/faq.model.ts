import mongoose, { Document, Schema } from "mongoose";

export interface IFAQ extends Document {
  question: string;
  category: string;
  status?: "published" | "draft" | "review";
  lastUpdated?: Date;
  answer?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FAQSchema: Schema<IFAQ> = new Schema<IFAQ>(
  {
    question: { type: String, required: true },
    category: { type: String, required: true },
    status: {
      type: String,
      enum: ["published", "review"],
      default: "review",
    },
    lastUpdated: { type: Date },
    answer: { type: String },
  },
  { timestamps: true }
);

FAQSchema.index({
  question: "text",
  answer: "text",
});


export default mongoose.model<IFAQ>("FAQ", FAQSchema);