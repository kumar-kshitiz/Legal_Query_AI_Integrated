import mongoose, { Document, Schema, Types } from "mongoose";

export type QueryStatus = "pending" | "in progress" | "answered" | "closed";
export type SenderType = "user" | "admin";
// export type QueryUrgency = "Low" | "Medium" | "High" | "Critical";
export type QueryCategory =
  | "Legal aid"
  | "startup"
  | "ADR"
  | "property dispute"
  | "miscellaneous";

export interface QueryConsent {
  guidanceAccepted: boolean;
  termsAccepted: boolean;
  acceptedAt: Date;
  termsVersion: string;
  ipAddress?: string;
}


export interface IQuery extends Document {
  userId: Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  city: string;
  state: string;
  issueCategory: QueryCategory;
  subject: string;
  question: string;
  status: QueryStatus;

  consent: QueryConsent;
  createdAt?: Date;
  updatedAt?: Date;
}

const QuerySchema = new Schema<IQuery>(
  {
    userId: { 
      type: Schema.Types.ObjectId, 
      ref: 'User',
      required: true,
      index: true,
    },

    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    age: { type: String, required: true },
    gender: { type: String, required: true },

    city: { type: String, required: true },
    state: { type: String, required: true },

    issueCategory: { type: String, enum: ["Legal aid", "startup", "ADR", "property dispute", "miscellaneous"], required: true },
    subject: { type: String, required: true },
    question: { type: String, required: true },
    // urgencyLevel: { type: String, enum: ["Low", "Medium", "High", "Critical"], required: true },
    status: { type: String, enum: ["pending", "in progress", "answered", "closed"], default: "pending" },
    // tags: { type: String, required: true },
    
    consent: {
      guidanceAccepted: {
        type: Boolean,
        required: true,
      },
      termsAccepted: {
        type: Boolean,
        required: true,
      },
      acceptedAt: {
        type: Date,
        default: Date.now,
      },
      termsVersion: {
        type: String,
        required: true,
      },
      ipAddress: String,
    },

  },
  { timestamps: true }
);

export default mongoose.model<IQuery>("Query", QuerySchema);