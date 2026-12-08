import express from 'express';

import {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationEmail
} from '../controllers/authController.js';

const router = express.Router();

// Customer registration
router.post('/register', registerUser);

// Verify email address
router.post('/verify-email', verifyEmail);

// Resend verification code
router.post('/resend-verification', resendVerificationEmail);

// User login
router.post('/login', loginUser);

export default router;