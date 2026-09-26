import { Request, Response, NextFunction } from 'express';

export const validateSignup = (req: Request, res: Response, next: NextFunction):void => {
  const { fullName, email, phone, password, confirmPassword } = req.body;

  if (!fullName || !email || !password) {
    res.status(400).json({ message: "All fields are required!" });
  }

  // if (password !== confirmPassword) {
  //   res.status(400).json({ message: "Passwords do not match!" });
  // }

  next();
};
