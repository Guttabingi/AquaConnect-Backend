
import express from 'express';

import {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationEmail
} from '../controllers/authController.js';

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new customer
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - phone
 *               - password
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: Amina Yusuf
 *               email:
 *                 type: string
 *                 format: email
 *                 example: amina@example.com
 *               phone:
 *                 type: string
 *                 example: "+2348012345678"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: "SecurePass123"
 *     responses:
 *       201:
 *         description: Registration successful; verification code sent
 *       400:
 *         description: Missing fields or password too short
 *       409:
 *         description: Email or phone already registered
 *       500:
 *         description: Server error
 */
router.post('/register', registerUser);

/**
 * @swagger
 * /api/auth/verify-email:
 *   post:
 *     summary: Verify a customer's email address
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - code
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: amina@example.com
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Invalid or expired verification code
 *       500:
 *         description: Server error
 */
router.post('/verify-email', verifyEmail);

/**
 * @swagger
 * /api/auth/resend-verification:
 *   post:
 *     summary: Resend an email verification code
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: amina@example.com
 *     responses:
 *       200:
 *         description: Verification request processed
 *       429:
 *         description: Wait 60 seconds before requesting another code
 *       500:
 *         description: Unable to send verification code
 */
router.post('/resend-verification', resendVerificationEmail);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in an existing user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: amina@example.com
 *               password:
 *                 type: string
 *                 example: "SecurePass123"
 *     responses:
 *       200:
 *         description: Login successful; returns user details and JWT token
 *       401:
 *         description: Invalid email or password
 *       403:
 *         description: Account deactivated or email not verified
 *       500:
 *         description: Server error
 */
router.post('/login', loginUser);

export default router;
