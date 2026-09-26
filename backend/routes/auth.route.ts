import express from 'express';  
import { signin } from '../controllers/login/signin.controller';
import { signup } from '../controllers/login/signup.controller';
import { validateSignup } from '../middlewares/validateSignup';
import { validateSignin } from '../middlewares/validateSignin';
import { googleAuth } from '../controllers/login/googleauth.controller';
import { googleCallback } from '../controllers/login/googlecallback.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { getCurrentUser } from '../controllers/user/user.controller';
import { logout } from '../controllers/login/logout.controller';

const router = express.Router();

router.post('/signup' , validateSignup, signup);
router.post('/signin', validateSignin, signin);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get('/me', authenticate, getCurrentUser);
router.post("/logout", logout);

export default router;