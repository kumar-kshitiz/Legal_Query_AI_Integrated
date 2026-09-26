import { getIO } from "../../Config/socketserver";
import { CustomSocket } from "../types/socket";

//    START TYPING


export const handleTyping = (
  socket: CustomSocket,
  receiverId: string,
  queryId: string
): void => {
  const io = getIO();

  io.to(receiverId).emit("typing", {
    queryId,
    fromUserId: socket.user.id,
  });
};


//    STOP TYPING


export const handleStopTyping = (
  socket: CustomSocket,
  receiverId: string,
  queryId: string
): void => {
  const io = getIO();

  io.to(receiverId).emit("stop_typing", {
    queryId,
    fromUserId: socket.user.id,
  });
};
