import { io, Socket } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.PROD && typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000/');

let socket: Socket | null = null;


  // Get singleton socket instance
 
export const getSocket = (): Socket => {
  if (socket) return socket;

  socket = io(SOCKET_URL, {
    withCredentials: true,     // cookie-based auth
    transports: ["websocket"],
    autoConnect: false,        // IMPORTANT
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  return socket;
};


  // Connect socket explicitly 
 
export const connectSocket = (token?: string): Socket => {
  const s = getSocket();
  if (token) {
    // Optionally set auth token (socket.io client will send it during connect)
    // Note: this requires server to read auth token from socket.handshake.auth
    // We set it on the instance for completeness; it's safe to ignore if unused.
    (s as any).auth = { token };
  }

  if (!s.connected) {
    s.connect();
    s.emit("connect_user"); // backend expects this
  }

  return s;
};


  // Disconnect  
 
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
  }
};


// Convenience wrappers used by hooks
export const sendChat = (payload: any) => {
  const s = getSocket();
  s.emit("send_message", payload);
};

export const emitDelivered = (messageIds: string[]) => {
  const s = getSocket();
  s.emit("message_delivered", messageIds);
};

export const emitRead = (messageIds: string[]) => {
  const s = getSocket();
  s.emit("message_read", messageIds);
};

export const joinRoom = () => {
  const s = getSocket();
  // join/identify the user on server — duplicate of connect_user but harmless
  if (s.connected) s.emit("connect_user");
};
