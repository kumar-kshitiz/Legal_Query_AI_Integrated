import { UserStatus, IUserStatus } from "../../models/userstatus.model";
import { CustomSocket } from "../types/socket";
import { IUser } from "../../models/user.model";

/**
 * Returns list of online users relevant to the requester
 * - user  -> list of online admins
 * - admin -> list of online users
 */
export type OnlineUserEntry = IUserStatus & { userId: IUser | null };

export const handleList = async (
  socket: CustomSocket
): Promise<OnlineUserEntry[] | null> => {
  const role = socket?.user?.role;

  if (!role) return null;

  // USER GET ONLINE ADMINS
  if (role === "Client") {
    const adminList = (await UserStatus.find({ online: true })
      .populate({
        path: "userId",
        select: "fullName email role",
        match: { role: "Admin" },
      })
      .lean()) as unknown as OnlineUserEntry[];

    const filtered = adminList.filter((u) => u.userId !== null);

    return filtered.length > 0 ? filtered : null;
  }

  // ADMIN GET ONLINE USERS
  const userList = (await UserStatus.find({ online: true })
    .populate({
      path: "userId",
      select: "fullName email role",
      match: { role: "Client" },
    })
    .lean()) as unknown as OnlineUserEntry[];

  const filtered = userList.filter((u) => u.userId !== null);

  return filtered.length > 0 ? filtered : null;
};
