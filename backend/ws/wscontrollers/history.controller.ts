import { fetchAndMarkChatHistory } from "../DBservices/historyservices";
import { CustomSocket } from "../types/socket";


  // Send chat history for a specific query to the requester

export const userhistory = async (
  socket: CustomSocket,
  queryId: string
): Promise<void> => {
  try {
    const { id: currentUserId } = socket.user;

    const { chats } = await fetchAndMarkChatHistory(
      queryId,
      currentUserId
    );

    socket.emit("chat_history", {
      queryId,
      chats,
    });
  } catch (err) {
    console.error("Error fetching chat history:", err);

    socket.emit("error", {
      message: "Failed to fetch chat history",
    });
  }
};
