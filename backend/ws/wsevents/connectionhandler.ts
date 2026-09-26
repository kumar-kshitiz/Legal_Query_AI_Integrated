import { CustomSocket } from "../types/socket";

import { handleChat } from "../wscontrollers/chat.controller";
import {
  handleTyping,
  handleStopTyping,
} from "../wscontrollers/typing.controller";
import {
  handleJoin,
  handleDisableConnection,
} from "../wscontrollers/connection.controller";
import {
  handleread,
  handledelivered,
} from "../wscontrollers/messagestatus.controller";
import { userhistory } from "../wscontrollers/history.controller";
import { handleList } from "../DBservices/getuserslist";

const handleConnection = (socket: CustomSocket) => {
  
    //  SOCKET CONNECT
 

  socket.on("connect_user", async () => {
    await handleJoin(socket);

    // send online users list
    const list = await handleList(socket);
    socket.emit("online_users", list);
  });

    //  SEND MESSAGE
 

  socket.on("send_message", async (data) => {
    await handleChat(socket, data);
  });

  
    //  MESSAGE STATUS
 

  socket.on("message_delivered", async (messageIds: string[]) => {
    await handledelivered(socket, messageIds);
  });

  socket.on("message_read", async (messageIds: string[]) => {
    await handleread(socket, messageIds);
  });

 
    //  TYPING INDICATORS
 

  socket.on(
    "typing",
    ({ receiverId, queryId }: { receiverId: string; queryId: string }) => {
      handleTyping(socket, receiverId, queryId);
    }
  );

  socket.on(
    "stop_typing",
    ({ receiverId, queryId }: { receiverId: string; queryId: string }) => {
      handleStopTyping(socket, receiverId, queryId);
    }
  );

  
    //  FETCH CHAT HISTORY
 

  socket.on("fetch_history", async ({ queryId }) => {
    await userhistory(socket, queryId);
  });

 
    //  DISCONNECT
 

  socket.on("disconnect", () => {
    handleDisableConnection(socket);
  });
};

export default handleConnection;
