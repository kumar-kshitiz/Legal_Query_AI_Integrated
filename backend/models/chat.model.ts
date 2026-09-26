import mongoose, { Document, Schema, Types } from "mongoose";

export type UserRole = "Client" | "Admin";

export type MessageStatus =
  | "sent"
  | "delivered"
  | "read";

export type MediaType =
  | "image"
  | "video"
  | "audio"
  | "file";


export interface IChat extends Document {
  queryId: Types.ObjectId;

  senderId: Types.ObjectId;
  senderRole: UserRole;

  receiverId: Types.ObjectId;
  receiverRole: UserRole;

  message?: string;

  media?: string;
  mediaType?: MediaType;

  status: MessageStatus;
  seenAt?: Date | null;

  createdAt: Date;
  updatedAt: Date;
}


const ChatSchema = new Schema<IChat>(
  {
    queryId: {
      type: Schema.Types.ObjectId,
      ref: "Query",
      required: true,
      index: true,
    },

    senderId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    senderRole: {
      type: String,
      enum: ["Client", "Admin"],
      required: true,
    },

    receiverId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    receiverRole: {
      type: String,
      enum: ["Client", "Admin"],
      required: true,
    },

    message: {
      type: String,
      trim: true,
      default: null,
    },

    media: {
      type: String,
      default: null,
    },

    mediaType: {
      type: String,
      enum: ["image", "video", "audio", "file"],
      default: null,
    },

    status: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
      index: true,
    },

    seenAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const ChatModel = mongoose.model<IChat>(
  "Chat",
  ChatSchema
);
