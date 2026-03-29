import { Router } from 'express';
import { logout, sendOtp, verifyOtp } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/logout', authMiddleware, logout);

export default router;
