import { ChatModel, IChat } from "../../models/chat.model";
import queryModel from "../../models/query.model";
import { ConnectionData, CustomSocket } from "../types/socket";
import { Types } from "mongoose";


//  Create Chat Message

export const createChat = async (
  socket: CustomSocket,
  data: ConnectionData
): Promise<IChat | null> => {
  try {
    if (!socket.user) {
      throw new Error("Socket user not found");
    }

    const { queryId, message } = data;
    const senderRole = socket.user.role;
    const receiverRole = senderRole === "Client" ? "Admin" : "Client";

    if (!queryId || !message || !message.trim()) {
      socket.emit("error", { message: "Invalid payload" });
      return null;
    }

    if (!data.receiverId) {
      socket.emit("error", { message: "Receiver id missing" });
      return null;
    }

    /* ===============================
       1️⃣ FETCH QUERY
    =============================== */
    const query = await queryModel.findById(queryId);
    if (!query) {
      socket.emit("error", { message: "Query not found" });
      return null;
    }

    /* ===============================
       2️⃣ BLOCK CLOSED QUERY
    =============================== */
    if (query.status === "closed") {
      socket.emit("error", { message: "Query is closed" });
      return null;
    }

    /* ===============================
       3️⃣ GET LAST MESSAGE
    =============================== */
    const lastChat = await ChatModel.findOne({ queryId }).sort({ createdAt: -1 });

    /* ===============================
       4️⃣ CLIENT PERMISSION RULES
    =============================== */
    if (senderRole === "Client") {
      // ❌ Client cannot start conversation
      if (!lastChat) {
        socket.emit("error", {
          message: "Wait for admin reply",
        });
        return null;
      }

      // ❌ Client cannot send twice
      if (lastChat.senderRole !== "Admin") {
        socket.emit("error", {
          message: "Wait for admin response",
        });
        return null;
      }
    }

    /* ===============================
       5️⃣ CREATE CHAT
    =============================== */
    const chat = await ChatModel.create({
      queryId: new Types.ObjectId(queryId),

      senderId: new Types.ObjectId(socket.user.id),
      senderRole,

      receiverId: new Types.ObjectId(data.receiverId),
      receiverRole,

      message,
      media: data.media ?? null,
      mediaType: data.mediaType ?? null,

      status: "sent",
    });

    /* ===============================
       6️⃣ AUTO-UPDATE QUERY STATUS
    =============================== */
    if (senderRole === "Admin" && query.status === "pending") {
      query.status = "answered";
      await query.save();
    }

    return chat;
  } catch (err) {
    console.error("createChat error:", err);
    return null;
  }
};


  //  Mark Messages as READ

export const markMessagesRead = async (
  messageIds: string[],
  userId: string
): Promise<void> => {
  try {
    const objectIds = messageIds.map((id) => new Types.ObjectId(id));
    await ChatModel.updateMany(
      {
        _id: { $in: objectIds },
        receiverId: new Types.ObjectId(userId),
        status: { $ne: "read" },
      },
      {
        status: "read",
        seenAt: new Date(),
      }
    );
  } catch (err) {
    console.error("markMessagesRead error:", err);
  }
};


  // Mark Messages as DELIVERED

export const markMessagesDelivered = async (
  messageIds: string[],
  userId: string
): Promise<void> => {
  try {
    const objectIds = messageIds.map((id) => new Types.ObjectId(id));
    await ChatModel.updateMany(
      {
        _id: { $in: objectIds },
        receiverId: new Types.ObjectId(userId),
        status: "sent",
      },
      {
        status: "delivered",
      }
    );
  } catch (err) {
    console.error("markMessagesDelivered error:", err);
  }
};
