import { useEffect, useRef, useState } from "react";
import {
  connectSocket,
  disconnectSocket,
  sendChat,
  emitDelivered,
  emitRead,
  joinRoom,
} from "../lib/socket.client";

export interface ChatMessage {
  _id?: string;
  from: string;
  text: string;
  timestamp?: string | number;
  status?: "sent" | "delivered" | "read" | "pending";
  tempId?: string;
}

export const useSocket = () => {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<any[]>([]);
  const socketRef = useRef<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token") || undefined;
    const s = connectSocket(token as string | undefined);
    socketRef.current = s;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    s?.on("connect", onConnect);
    s?.on("disconnect", onDisconnect);

    s?.on("chat_history", (payload: { chats: ChatMessage[] }) => {
      // replace messages with history
      setMessages((prev) => {
        // merge while avoiding duplicates
        const ids = new Set(prev.map((m) => m._id || m.tempId));
        const merged = [...prev];
        payload.chats.forEach((c: any) => {
          if (!ids.has(c._id)) merged.push({
            _id: c._id,
            from: c.from,
            text: c.message,
            timestamp: c.timestamp,
            status: c.status || "delivered",
          });
        });
        // sort by timestamp
        merged.sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
        return merged;
      });
    });

    s?.on("chat", (data: any) => {
      // incoming chat from server
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === data.messageId || m.tempId === data.tempId);
        if (exists) return prev;
        const msg: ChatMessage = {
          _id: data.messageId,
          from: data.from,
          text: data.text || data.message || "",
          timestamp: data.timestamp || Date.now(),
          status: "sent",
        };
        return [...prev, msg];
      });
    });

    s?.on("message_status", (payload: any) => {
      const { messageId, status } = payload;
      setMessages((prev) => prev.map((m) => (m._id === messageId ? { ...m, status } : m)));
    });

    s?.on("online_users", (list: any[]) => {
      setOnlineUsers(list || []);
    });

    s?.on("typing", (_payload: any) => {
      // could set typing indicators per user
    });

    s?.on("stop_typing", (_payload: any) => {
      // stop typing
    });

    // join room after connect
    s?.on("connect", () => {
      joinRoom();
    });

    return () => {
      s?.off("connect", onConnect);
      s?.off("disconnect", onDisconnect);
      s?.off("chat_history");
      s?.off("chat");
      s?.off("message_status");
      s?.off("online_users");
      disconnectSocket();
    };
  }, []);

  const sendMessage = (to: string, text: string) => {
    const tempId = `t_${Date.now()}`;
    // optimistic add
    const optimistic: ChatMessage = { tempId, from: "me", text, timestamp: Date.now(), status: "pending" };
    setMessages((prev) => [...prev, optimistic]);
    sendChat({ to, text, tempId });
  };

  const markDelivered = (messageIds: string[], senderId?: string) => {
    emitDelivered(messageIds);
    setMessages((prev) => prev.map((m) => (messageIds.includes(m._id || "") ? { ...m, status: "delivered" } : m)));
  };

  const markRead = (messageIds: string[], senderId?: string) => {
    emitRead(messageIds);
    setMessages((prev) => prev.map((m) => (messageIds.includes(m._id || "") ? { ...m, status: "read" } : m)));
  };

  return {
    connected,
    messages,
    onlineUsers,
    sendMessage,
    markDelivered,
    markRead,
    rawSocket: socketRef.current,
  };
};

export default useSocket;
