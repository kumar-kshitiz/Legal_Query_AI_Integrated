import { Request, Response } from "express";
import Home from "../../models/home.model";

export const getHomeContent = async (req: Request, res: Response) => {
  try {
    const content = await Home.findOne();
    if (!content){
        res.status(404).json({ message: "Not found" }); 
        return; 
    } 
    res.json(content);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const createHomeContent = async (req: Request, res: Response) => {
  try {
    const existing = await Home.findOne();
    if (existing) {
        res.status(400).json({ message: "Home Content already exists" });
        return;
    }
    const content = new Home(req.body);
    await content.save();
    res.status(201).json(content);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateHomeContent = async (req: Request, res: Response) => {
  try {
    const content = await Home.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!content){ 
        res.status(404).json({ message: "Not found" }); 
        return; 
    } 
    res.json(content);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteHomeContent = async (req: Request, res: Response) => {
  try {
    await Home.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};
