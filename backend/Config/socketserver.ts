import { Server } from "socket.io";
import verifyauth from "../middlewares/wsauth";
import handleConnection from "../ws/wsevents/connectionhandler";
import { CustomSocket } from "../ws/types/socket";
import { clientKey, LimitExceeded, RequestLimits } from '../src/request-limits';

let io: Server;
// export const setupChatSocket = (httpServer: any): Server => {
//   io = new Server(httpServer, {
//     path: "/socket.io",
//     cors:{
//       origin: [process.env.USER_FRONTEND_URL],
//       methods: ["GET", "POST", "PUT", "DELETE"],
//       credentials: true
//     },
//   });

//   io.use(verifyauth);
//   io.on("connection", async (socket: CustomSocket) => {
//     handleConnection(socket);
//   });

//   return io;
// };



export const setupChatSocket = (httpServer: any, limits: RequestLimits): Server => {
  io = new Server(httpServer, {
    path: "/socket.io",
    maxHttpBufferSize: 64 * 1024,
    allowRequest: (req, callback) => {
      void limits.consume('api', clientKey(req)).then(
        () => callback(null, true),
        () => callback('Connection rate limited or service unavailable', false),
      );
    },
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);

        const allowedOrigins = [
          process.env.USER_FRONTEND_URL_1,
          process.env.USER_FRONTEND_URL_2,
          process.env.USER_FRONTEND_URL_3,
          process.env.USER_FRONTEND_URL_4,
          process.env.USER_FRONTEND_URL,
          process.env.ADMIN_FRONTEND_URL,
          // process.env.NODE_ENV === 'development'
          //   ? process.env.LOCALHOST_FRONTEND_URL
          //   : null,
        ].filter(Boolean);

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error("Socket CORS blocked"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE"],
    },
  });

  io.use(verifyauth);

  io.on("connection", (socket: CustomSocket) => {
    // Account-based counters prevent reconnects or multiple sockets resetting event quotas.
    socket.use((_packet, next) => {
      if (!socket.user?.id) { socket.disconnect(true); return; }
      void limits.consume('socket', String(socket.user.id)).then(() => next(), error => {
        socket.emit('rate_limit', {
          message: error instanceof LimitExceeded ? error.message : 'Service temporarily unavailable',
          retryAfter: error instanceof LimitExceeded ? error.retryAfter : 30,
        });
        // Stop packet floods and do not run the event's database/business handler.
        socket.disconnect(true);
      });
    });
    handleConnection(socket);
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.io not initialized yet!");
  }
  return io;
};
