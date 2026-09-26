import Page from "../../models/page.model";
import { Request, Response } from "express";

export const getPages = async (req: Request, res: Response) => {
  const { search } = req.query;
  let filter: any = {};
  if (search) filter.title = { $regex: search, $options: "i" };
  const pages = await Page.find(filter);
  res.json(pages);
};

export const getPageById = async (req: Request, res: Response) => {
  const page = await Page.findById(req.params.id);
  if (!page)  res.status(404).json({ message: "Not found" });
  res.json(page);
};

export const createPage = async (req: Request, res: Response) => {
  const page = new Page(req.body);
  await page.save();
  res.status(201).json(page);
};

export const updatePage = async (req: Request, res: Response) => {
  const page = await Page.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!page)  res.status(404).json({ message: "Not found" });
  res.json(page);
};

export const deletePage = async (req: Request, res: Response) => {
  await Page.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};