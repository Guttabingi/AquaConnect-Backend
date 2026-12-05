
import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomInt, createHash } from 'crypto';
import { sendVerificationEmail } from '../services/emailService.js';

// Generate a secure six-digit verification code
const generateVerificationCode = () =>
    randomInt(100000, 1000000).toString();

// Hash the verification code before storing it
const hashVerificationCode = (code) =>
    createHash('sha256').update(code).digest('hex');

// Register a new customer
export const registerUser = async (req, res) => {
    const client = await pool.connect();

    try {
        const { full_name, email, phone, password } = req.body;

        if (!full_name || !email || !phone || !password) {
            return res.status(400).json({
                message: 'All fields are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters long.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();

        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1 OR phone = $2',
            [normalizedEmail, normalizedPhone]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: 'Email or phone number is already registered.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const code = generateVerificationCode();
        const codeHash = hashVerificationCode(code);

        await client.query('BEGIN');

        const result = await client.query(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role, email_verified)
            VALUES ($1, $2, $3, $4, $5, FALSE)
            RETURNING id, full_name, email, phone, role, is_active,
                      email_verified, created_at`,
            [
                full_name.trim(),
                normalizedEmail,
                normalizedPhone,
                passwordHash,
                'customer'
            ]
        );

        const user = result.rows[0];

        await client.query(
            `INSERT INTO email_verification_tokens
            (user_id, token_hash, expires_at)
            VALUES ($1, $2, NOW() + INTERVAL '10 minutes')`,
            [user.id, codeHash]
        );

        await client.query('COMMIT');

        // Send the verification email after saving the account
        try {
            await sendVerificationEmail(normalizedEmail, code);

            return res.status(201).json({
                message: 'Registration successful. Please check your email for your verification code.',
                user
            });
        } catch (emailError) {
            console.error('Verification email error:', emailError.message);

            return res.status(201).json({
                message: 'Your account was created, but the verification email could not be sent. Please request a new code.',
                user
            });
        }

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Registration error:', error.message);

        return res.status(500).json({
            message: 'An error occurred during registration.'
        });
    } finally {
        client.release();
    }
};

// Verify a customer's email address
export const verifyEmail = async (req, res) => {
    const client = await pool.connect();

    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({
                message: 'Email and verification code are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        await client.query('BEGIN');

        const result = await client.query(
            `SELECT u.id, u.email_verified,
                    t.token_hash, t.expires_at
             FROM users u
             JOIN email_verification_tokens t ON t.user_id = u.id
             WHERE u.email = $1
             FOR UPDATE OF u, t`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(400).json({
                message: 'Invalid or expired verification code.'
            });
        }

        const record = result.rows[0];

        if (record.email_verified) {
            await client.query('COMMIT');

            return res.status(200).json({
                message: 'Your email is already verified.'
            });
        }

        if (new Date(record.expires_at) <= new Date()) {
            await client.query(
                'DELETE FROM email_verification_tokens WHERE user_id = $1',
                [record.id]
            );

            await client.query('COMMIT');

            return res.status(400).json({
                message: 'Verification code has expired. Please request a new one.'
            });
        }

        const submittedCodeHash = hashVerificationCode(code.toString());

        if (submittedCodeHash !== record.token_hash) {
            await client.query('ROLLBACK');

            return res.status(400).json({
                message: 'Invalid or expired verification code.'
            });
        }

        await client.query(
            'UPDATE users SET email_verified = TRUE WHERE id = $1',
            [record.id]
        );

        await client.query(
            'DELETE FROM email_verification_tokens WHERE user_id = $1',
            [record.id]
        );

        await client.query('COMMIT');

        return res.status(200).json({
            message: 'Email verified successfully. You can now log in.'
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Email verification error:', error.message);

        return res.status(500).json({
            message: 'An error occurred while verifying your email.'
        });
    } finally {
        client.release();
    }
};

// Resend a verification code
export const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            'SELECT id, email_verified FROM users WHERE email = $1',
            [normalizedEmail]
        );

        // Use a general response so account existence is not disclosed
        if (result.rows.length === 0 || result.rows[0].email_verified) {
            return res.status(200).json({
                message: 'If your account needs verification, a code will be sent to your email.'
            });
        }

        const user = result.rows[0];

        // Prevent repeated requests within 60 seconds
        const recentToken = await pool.query(
            `SELECT id FROM email_verification_tokens
             WHERE user_id = $1
             AND created_at > NOW() - INTERVAL '60 seconds'`,
            [user.id]
        );

        if (recentToken.rows.length > 0) {
            return res.status(429).json({
                message: 'Please wait 60 seconds before requesting another code.'
            });
        }

        const code = generateVerificationCode();
        const codeHash = hashVerificationCode(code);

        await pool.query(
            `INSERT INTO email_verification_tokens
            (user_id, token_hash, expires_at)
            VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
            ON CONFLICT (user_id)
            DO UPDATE SET
                token_hash = EXCLUDED.token_hash,
                expires_at = EXCLUDED.expires_at,
                created_at = CURRENT_TIMESTAMP`,
            [user.id, codeHash]
        );

        await sendVerificationEmail(normalizedEmail, code);

        return res.status(200).json({
            message: 'A new verification code has been sent to your email.'
        });

    } catch (error) {
        console.error('Resend verification error:', error.message);

        return res.status(500).json({
            message: 'Unable to send a verification code. Please try again.'
        });
    }
};

// Login an existing user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT id, full_name, email, phone, password_hash,
                    role, is_active, email_verified
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const user = result.rows[0];

        if (!user.is_active) {
            return res.status(403).json({
                message: 'Your account has been deactivated.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        if (!user.email_verified) {
            return res.status(403).json({
                message: 'Please verify your email address before logging in.'
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        delete user.password_hash;

        return res.status(200).json({
            message: 'Login successful.',
            user,
            token
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            message: 'An error occurred during login.'
        });
    }
};
