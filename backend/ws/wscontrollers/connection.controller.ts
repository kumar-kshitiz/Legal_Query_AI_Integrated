import { CustomSocket } from "../types/socket";
import {
  handleofflinestatus,
  handleonlinestatus,
} from "./status.controller";


//   Handle socket connection
// - mark user online
// - join personal room

export const handleJoin = async (
  socket: CustomSocket
): Promise<CustomSocket["user"]> => {
  // mark online + attach user to socket
  const user = await handleonlinestatus(socket);

  // join user-specific room (IMPORTANT)
  socket.join(user.id);

  return user;
};


  // Handle socket disconnect
  // - mark user offline

export const handleDisableConnection = (
  socket: CustomSocket
): void => {
  handleofflinestatus(socket);
};
