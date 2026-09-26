import { Request, Response } from "express";
import mongoose from "mongoose";
import { User } from "../../models/user.model";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// Get all users
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  }
};

// Get user by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user)  res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  }
};

// Get current authenticated user (from token)
interface AuthRequest extends Request {
  user?: any;
}

export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    console.log("admincheck 3 - started getting user");
    const decoded = req.user;
    // console.log);
    console.log("admincheck 4 decoded token:", decoded);
    const userId = decoded?.userId || decoded?.id || decoded?._id;
    if (!userId) {
      console.log("admincheck 5 - userid not found");
      return res.status(401).json({ error: "Unauthorized" });
    }
    const user = await User.findById(userId).select("-password");
    console.log("admincheck 5.2 - fetched user");

    if (!user) return res.status(404).json({ error: "User not found" });
    console.log("admincheck 6 - done");

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  }
};

// Create a new user
export const createUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, password, role, status } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser)  res.status(400).json({ error: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
      role,
      status,
      lastActive: new Date(),
    });

    await user.save();

    const { password: _, ...userWithoutPassword } = user.toObject();
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : "Failed to create user" });
  }
};

// Update User
export const updateUser = async (req: any, res: Response) => {
  try {
    // console.log("rae");
    const userId = req.user?.userId || req.params.id; 
    const { currentPassword, newPassword, ...updateData } = req.body;

    const user = await User.findById(userId).select("+password");
    if (!user) return res.status(404).json({ error: "User not found" });

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: "Current password is required" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }

      updateData.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    }

    const allowedFields = ["fullName", "email", "phone", "status", "password"];
    const safeData = Object.fromEntries(
      Object.entries(updateData).filter(([key]) => allowedFields.includes(key))
    );

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { ...safeData, lastActive: new Date() },
      { new: true, runValidators: true }
    ).select("-password");

    res.json(updatedUser);
  } catch (err) {
    console.error("Error updating user:", err);
    res
      .status(400)
      .json({ error: err instanceof Error ? err.message : "Failed to update user" });
  }
};

// Delete a user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser)  res.status(404).json({ error: "User not found" });

    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to delete user" });
  }
};
