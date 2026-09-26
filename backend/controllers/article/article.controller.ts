import Article from "../../models/article.model";
import { Request, Response } from "express";

export const getArticles = async (req: Request, res: Response) => {
  const { status, search } = req.query;
  let filter: any = {};
  if (status && status !== "all") filter.status = status;
  if (search) filter.title = { $regex: search, $options: "i" };
  const articles = await Article.find(filter);
  res.json(articles);
};

export const getArticleById = async (req: Request, res: Response): Promise<void> => {
 const article = await Article.findById(req.params.id);
  if (!article)  res.status(404).json({ message: "Not found" });
  res.json(article);
};

export const createArticle = async (req: Request, res: Response) => {
  const article = new Article(req.body);
  await article.save();
  res.status(201).json(article);
};

export const updateArticle = async (req: Request, res: Response) => {
  const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!article)  res.status(404).json({ message: "Not found" });
  res.json(article);
};

export const deleteArticle = async (req: Request, res: Response) => {
  await Article.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};