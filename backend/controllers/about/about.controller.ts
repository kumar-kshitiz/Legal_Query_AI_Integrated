import { Request, Response } from "express";
import About from "../../models/about.model";

export const getAbout = async (req: Request, res: Response) => {
  try {
    const content = await About.find();
    // console.log(content);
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

export const createAbout = async (req: Request, res: Response) => {
  try {
    // console.log("About content: ",req.body);
    // const {platform,url} = req.body;
    const content = new About(req.body);
    await content.save();
    res.status(201).json(content);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateAbout = async (req: Request, res: Response) => {
  try {
    const content = await About.findByIdAndUpdate(req.params.id, req.body, { new: true });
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

export const deleteAbout = async (req: Request, res: Response) => {
  try {
    await About.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};
