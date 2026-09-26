import {
  markMessagesDelivered,
  markMessagesRead,
} from "../DBservices/chatservices";
import { getIO } from "../../Config/socketserver";
import { CustomSocket } from "../types/socket";


  //  MARK MESSAGES AS READ


export const handleread = async (
  socket: CustomSocket,
  messageIds: string[]
): Promise<void> => {
  const { id: currentUserId } = socket.user;
  const io = getIO();

  // update DB
  await markMessagesRead(messageIds, currentUserId);

  // notify original senders
  messageIds.forEach((messageId) => {
    io.emit("message_status", {
      messageId,
      status: "read",
      readerId: currentUserId,
    });
  });
};

  //  MARK MESSAGES AS DELIVERED


export const handledelivered = async (
  socket: CustomSocket,
  messageIds: string[]
): Promise<void> => {
  const { id: currentUserId } = socket.user;
  const io = getIO();

  // update DB
  await markMessagesDelivered(messageIds, currentUserId);

  // notify original senders
  messageIds.forEach((messageId) => {
    io.emit("message_status", {
      messageId,
      status: "delivered",
      receiverId: currentUserId,
    });
  });
};
