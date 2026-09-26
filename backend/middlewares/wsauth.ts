import cookie from "cookie";
import { verifyjwtToken } from "./verifytoken";
import { Socket } from "socket.io";

interface AuthenticatedSocket extends Socket {
  user?: {
    id: string;
    role: "Client" | "Admin";
    email?: string;
  };
}

const verifyauth = (
  socket: AuthenticatedSocket,
  next: (err?: Error) => void
) => {
  try {
    const rawCookie = socket.handshake.headers.cookie;

    // console.log("RAW COOKIE:", rawCookie);

    if (!rawCookie) {
      return next(new Error("No cookies sent"));
    }

    const cookies = cookie.parse(rawCookie);
    const token = cookies.accessToken;
    // console.log(token);
    if (!token) {
      return next(new Error("Auth cookie not found"));
    }

    const decoded: any = verifyjwtToken(token);
    // console.log(decoded);
    socket.user = {
      id: decoded.userId || decoded._id,
      role: decoded.role,
    //   email: decoded.email,
    };

    // console.log("WS AUTH USER:", socket.user);

    next();
  } catch (err) {
    console.error("WS AUTH ERROR:", err);
    next(new Error("Unauthorized"));
  }
};

export default verifyauth;
