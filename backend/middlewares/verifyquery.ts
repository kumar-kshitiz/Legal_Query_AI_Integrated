import { Request, Response, NextFunction } from "express";

const nullChecks = (req: Request, res: Response, next: NextFunction): void => {
  const {
    fullName,
    email,
    phone,
    subject,
    question,
    location,
    issueCategory,
    urgencyLevel,
    status,
  } = req.body;

  if (
    !fullName ||
    !email ||
    !phone ||
    !subject ||
    !question ||
    !location ||
    !issueCategory ||
    !urgencyLevel ||
    !status
  ) {
    res.status(400).send("All fields are required.");
  }

  next();
};

export default nullChecks;
