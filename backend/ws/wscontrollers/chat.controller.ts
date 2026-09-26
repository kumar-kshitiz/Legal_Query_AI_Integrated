import { createChat } from "../DBservices/chatservices";
import { getIO } from "../../Config/socketserver";
import { CustomSocket, ConnectionData } from "../types/socket";

/**
 * Handles sending a chat message
 */
export const handleChat = async (
  socket: CustomSocket,
  data: ConnectionData
): Promise<void> => {
  try {
    const chat = await createChat(socket, data);
    if (!chat) return;

    const io = getIO();

   
      //  Emit message to RECEIVER


    io.to(data.receiverId).emit("receive_message", {
      _id: chat._id,
      queryId: chat.queryId,

      senderId: chat.senderId,
      senderRole: chat.senderRole,

      receiverId: chat.receiverId,
      receiverRole: chat.receiverRole,

      message: chat.message,
      media: chat.media,
      mediaType: chat.mediaType,

      status: chat.status,
      createdAt: chat.createdAt,
    });

    
    //  Acknowledge sender

    socket.emit("message_sent", {
      tempId: data.tempId ?? null,
      message: {
        _id: chat._id,
        status: chat.status,
        createdAt: chat.createdAt,
      },
    });
  } catch (err) {
    console.error("handleChat error:", err);
  }
};
