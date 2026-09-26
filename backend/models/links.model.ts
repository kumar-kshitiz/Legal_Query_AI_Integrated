import mongoose, { Document, Schema } from "mongoose";

export interface ISocialLink extends Document {
  platform: string;          // e.g., Instagram, Facebook
  url: string;               // Profile URL
  createdAt: Date;
  updatedAt: Date;
}

const SocialLinkSchema: Schema<ISocialLink> = new Schema<ISocialLink>(
  {
    platform: { type: String,   unique: true },
    url: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<ISocialLink>("SocialLink", SocialLinkSchema);
