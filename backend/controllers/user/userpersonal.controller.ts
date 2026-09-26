import { Request, Response } from "express";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const userPersonalUpdate = async (req: any, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { currentPassword, newPassword, fullName, phone } = req.body;

    const user = await User.findById(userId).select("+password");
    if (!user) return res.status(404).json({ error: "User not found" });

    // Update other fields
    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;

    // Password change logic (PRODUCTION READY)
    if (newPassword && newPassword.trim() !== "") {

      // 1. Require current password
      if (!currentPassword) {
        return res.status(400).json({
          error: "Current password is required",
        });
      }

      // 2. Verify current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({
          error: "Current password is incorrect",
        });
      }

      // 3. Prevent same password reuse
      const isSame = await bcrypt.compare(newPassword, user.password);
      if (isSame) {
        return res.status(400).json({
          error: "New password cannot be same as current password",
        });
      }

      // 4. Hash and update
      user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    }

    user.lastActive = new Date();

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    res.json(userObj);

  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Update failed" });
  }
};