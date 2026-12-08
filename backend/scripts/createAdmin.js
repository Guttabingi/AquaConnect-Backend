
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD from your .env file.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

const name = process.env.ADMIN_NAME;
const email = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim().toLowerCase() : '';
const phone = process.env.ADMIN_PHONE;
const password = process.env.ADMIN_PASSWORD ?? '';

const ready = Boolean(name) && Boolean(email) && Boolean(phone) && password.length >= 8;

if (!ready) {
    console.error('Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD (8+ characters) in .env first.');
    process.exit(1);
}

try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

    if (existing.rows.length > 0) {
        await pool.query("UPDATE users SET role = 'admin', email_verified = TRUE WHERE email = $1", [email]);
        console.log('Existing user promoted to admin: ' + email);
    } else {
        const passwordHash = await bcrypt.hash(password, 12);
        await pool.query(
            "INSERT INTO users (full_name, email, phone, password_hash, role, email_verified) VALUES ($1, $2, $3, $4, 'admin', TRUE)",
            [name.trim(), email, phone.trim(), passwordHash]
        );
        console.log('Admin created: ' + email);
    }
} catch (error) {
    console.error('Could not create admin:', error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}