import { CustomSocket } from "../types/socket";
import { getIO } from "../../Config/socketserver";
import {
  updateOnlineStatus,
  updateOfflineStatus,
} from "../DBservices/userstatus";


  // Handle user coming online

export const handleonlinestatus = async (
  socket: CustomSocket
): Promise<CustomSocket["user"]> => {
  const io = getIO();
  const user = socket.user;

  // join personal room (CRITICAL)
  socket.join(user.id);

  // update DB
  await updateOnlineStatus(user.id);

  // notify others (admins/users listening globally)
  io.emit("user_status", {
    userId: user.id,
    role: user.role,
    status: "online",
  });

  return user;
};


  // Handle user going offline

export const handleofflinestatus = async (
  socket: CustomSocket
): Promise<void> => {
  const io = getIO();
  const user = socket.user;

  await updateOfflineStatus(user.id);

  io.emit("user_status", {
    userId: user.id,
    role: user.role,
    status: "offline",
    lastSeen: new Date(),
  });
};
