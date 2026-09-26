import { Request, Response } from "express";
import Query from "../../models/query.model";
import { User } from "../../models/user.model";
import { ChatModel } from "../../models/chat.model";

// GET /api/query
export const getQueries = async (req: Request, res: Response) => {
  try {
    const queries = await Query.find()
      .populate("userId", "fullName email")
      .sort({ createdAt: -1 })
      .lean();

    // console.log("QUERY SAMPLE:", queries[0]);

    res.json(queries);
  } catch (err) {
    console.error("getQueries error:", err);
    res.status(500).json({ message: "Failed to fetch queries" });
  }
};


// GET /api/query/:id
export const getQuery = async (req: Request, res: Response) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query)  res.status(404).json({ message: "Query not found" });
    res.json(query);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch query" });
  }
};

export const getMyQueries = async (req: Request, res: Response) => {
  try {
    // user id injected by auth middleware
    // console.log("aer");
    const userId = (req as any).user?.userId;
    // console.log(userId);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const queries = await Query.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json(queries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch user queries" });
  }
};

// POST /api/query
export const createQuery = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    // console.log(userId);
    const { question, ...rest } = req.body;

    const admin = await User.findOne({ role: "Admin" }).select("_id");
    if (!admin) {
      return res.status(500).json({ message: "No admin available" });
    }
    
    const newQuery = await Query.create({
      userId,
      question,
      ...rest,
    });
    
    await User.findByIdAndUpdate(
      userId,
      { $inc: { queriesCount: 1 } },
      { new: true }
    );
    
    // return res.status(201).json("newQuery");
    const chat=await ChatModel.create({
      queryId: newQuery._id,

      senderId: userId,
      senderRole: "Client",

      receiverId: admin._id,
      receiverRole: "Admin",

      message: question,
      status: "sent",
    });
    // console.log(chat);
    // console.log(newQuery);
    return res.status(201).json(newQuery);
  } catch (err) {
    console.error("createQuery error:", err);
    return res.status(400).json({ message: "Failed to create query" });
  }
};

// PUT /api/query/:id
export const updateQuery = async (req: Request, res: Response) => {
  try {
    const updated = await Query.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated)  res.status(404).json({ message: "Query not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Failed to update query" });
  }
};

// POST /api/query/:id/answer
export const answerQuery = async (req: Request, res: Response) => {
  try {
    const query = await Query.findById(req.params.id);
    if (!query)  res.status(404).json({ message: "Query not found" });

    if (query.status === "closed") {
      return res.status(403).json({
        message: "Query is closed. Cannot send reply.",
      });
    }

    // query.messages.push({
    //   senderType: "admin",
    //   senderId: req.user.id, // admin user id from auth middleware
    //   message: message.trim(),
    //   createdAt: new Date(),
    // });

    await query.save();
    res.json(query);
  } catch (err) {
    res.status(400).json({ message: "Failed to send answer" });
  }
};

// DELETE /api/query/:id
export const deleteQuery = async (req: Request, res: Response) => {
  try {
    const deleted = await Query.findByIdAndDelete(req.params.id);
    if (!deleted)  res.status(404).json({ message: "Query not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ message: "Failed to delete query" });
  }
};