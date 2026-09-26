import { Types } from "mongoose";
import { ChatModel } from "../../models/chat.model";
import {
  UserRole,
  MessageStatus,
  MediaType,
} from "../../models/chat.model";

interface IChatLean {
  _id?: unknown;
  queryId: Types.ObjectId | string;

  senderId: Types.ObjectId | string;
  senderRole: UserRole;

  receiverId: Types.ObjectId | string;
  receiverRole: UserRole;

  message?: string | null;

  media?: string | null;
  mediaType?: MediaType | null;

  status: MessageStatus;
  seenAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

interface ChatHistoryResult {
  chats: IChatLean[];
}

/**
 * Fetch chat history for a query and mark messages as delivered
 * This works for BOTH admin & user
 */
export const fetchAndMarkChatHistory = async (
  queryId: string,
  currentUserId: string
): Promise<ChatHistoryResult> => {
  try {
    const queryObjectId = new Types.ObjectId(queryId);
    const userObjectId = new Types.ObjectId(currentUserId);


    // Fetch chat history

    const chats = await ChatModel.find({ queryId: queryObjectId })
      .sort({ createdAt: 1 })
      .lean();

      //  Mark messages as DELIVERED
      //  (messages sent to current user)

    await ChatModel.updateMany(
      {
        queryId: queryObjectId,
        receiverId: userObjectId,
        status: "sent",
      },
      {
        $set: { status: "delivered" },
      }
    );

    return { chats };
  } catch (err) {
    console.error("Error fetching chat history:", err);
    throw err;
  }
};
