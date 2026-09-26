import Media from "../../models/media.model";
import { Request, Response } from "express";

export const getMedia = async (req: Request, res: Response) => {
  const { search } = req.query;
  let filter: any = {};
  if (search) filter.filename = { $regex: search, $options: "i" };
  const media = await Media.find(filter);
  res.json(media);
};

export const getMediaById = async (req: Request, res: Response) => {
  const media = await Media.findById(req.params.id);
  if (!media)  res.status(404).json({ message: "Not found" });
  res.json(media);
};

export const createMedia = async (req: Request, res: Response) => {
  // For file upload, you'll need to use multer middleware (not shown here!)
  const media = new Media(req.body);
  await media.save();
  res.status(201).json(media);
};

export const deleteMedia = async (req: Request, res: Response) => {
  await Media.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};