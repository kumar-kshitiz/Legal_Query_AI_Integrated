import { Request, Response } from 'express';
import {User} from '../models/user.model';

export const getTotalUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const total = await User.countDocuments();
    res.status(200).json({ totalUsers: total });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};