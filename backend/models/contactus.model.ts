import mongoose, { Document, Schema } from "mongoose";

export interface IContactUs extends Document {
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ContactUsSchema: Schema<IContactUs> = new Schema<IContactUs>(
  {
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, required: true },
    contactAddress: { type: String, required: true },
    contactHours: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model<IContactUs>("ContactUs", ContactUsSchema);
