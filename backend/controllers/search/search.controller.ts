import Assistance from '../../models/assistance.model';
import FAQ from '../../models/faq.model';
import { Request, Response } from "express";

export const searchAll = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query.query as string;

    if (!query || typeof query !== "string") {
      res.status(400).json({ message: "Query is required" });
      return;
    }1

    const faqResults = await FAQ.find(
      { $text: { $search: query } },
      { score: { $meta: "textScore" } }
    ).lean();

    const assistanceResults = await Assistance.find(
      { $text: { $search: query } },
      { score: { $meta: "textScore" } }
    ).lean();

    const slugify = (text) => {
      return text
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");          // spaces → hyphens
    };

    const results = [
      ...faqResults.map((item) => ({
        id: item._id,
        title: item.question,
        type: "faq",
        route: `/${slugify(item.category)}`,
      })),

      ...assistanceResults.map((item) => ({
        id: item._id,
        title: item.shortDescription,
        type: "assistance",
        route: `/${slugify(item.category)}`,
      })),
    ];

    res.status(200).json(results);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};