import { Request, Response } from "express";
import Link from "../../models/links.model";

export const getSocialLinks = async (req: Request, res: Response) => {
  try {
    const content = await Link.find();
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

export const createSocialLinks = async (req: Request, res: Response) => {
  try {
    // console.log("Link content: ",req.body);
    const {platform,url} = req.body;
    const content = new Link({
        platform:platform,
        url,
    });
    await content.save();
    res.status(201).json(content);
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateSocialLinks = async (req: Request, res: Response) => {
  try {
    const content = await Link.findByIdAndUpdate(req.params.id, req.body, { new: true });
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

export const deleteSocialLinks = async (req: Request, res: Response) => {
  try {
    await Link.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Server error" });
  }
};
