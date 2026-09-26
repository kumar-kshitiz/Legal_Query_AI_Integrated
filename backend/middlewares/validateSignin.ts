import { Request, Response, NextFunction } from 'express';

export const validateSignin = (req: Request, res: Response, next: NextFunction):void => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "All fields are required" });
  }

  next();
};
