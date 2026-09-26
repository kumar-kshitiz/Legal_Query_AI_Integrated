import mongoose,{ Schema,Document } from "mongoose";

export interface IUserStatus extends Document {
  userId: mongoose.Types.ObjectId;
  online: boolean;
  lastSeen: Date;
}

const UserStatusSchema = new Schema<IUserStatus>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    online: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const UserStatus = mongoose.model<IUserStatus>("UserStatus", UserStatusSchema);
