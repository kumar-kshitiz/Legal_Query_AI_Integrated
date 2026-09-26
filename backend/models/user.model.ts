// models/user.model.ts
import mongoose, { Document, Schema } from "mongoose";

export type UserRole = "Client" | "Admin";
export type UserStatus = "active" | "inactive" | "suspended";

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  queriesCount?: number;
  lastActive?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  googleId?: string;
  provider?: string;
  picture?: string;
}

const UserSchema: Schema<IUser> = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    phone: {
      type: String,
    },
    // Make password optional so OAuth users can be created
    password: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      enum: ["Client", "Admin"],
      default: "Client",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    queriesCount: {
      type: Number,
      default: 0,
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    // OAuth / social fields
    googleId: {
      type: String,
      index: true,
      sparse: true,
    },
    provider: {
      type: String,
      default: "local",
    },
    picture: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model<IUser>("User", UserSchema);