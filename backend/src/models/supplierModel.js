
import pool from '../config/db.js';

// Create a supplier business profile
export const createSupplierProfile = async (userId, profile) => {
    const { business_name, business_description, business_phone, business_email } = profile;

    const result = await pool.query(
        `INSERT INTO supplier_profiles
        (user_id, business_name, business_description, business_phone, business_email)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [userId, business_name, business_description, business_phone, business_email]
    );

    return result.rows[0];
};

// Get the logged-in supplier's profile
export const getSupplierProfile = async (userId) => {
    const result = await pool.query(
        `SELECT id, user_id, business_name, business_description,
                business_phone, business_email, verification_status,
                is_available, created_at, updated_at
         FROM supplier_profiles
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
};

// Update supplier business details
export const updateSupplierProfile = async (userId, profile) => {
    const { business_name, business_description, business_phone, business_email } = profile;

    const result = await pool.query(
        `UPDATE supplier_profiles
         SET business_name = $1,
             business_description = $2,
             business_phone = $3,
             business_email = $4,
             updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $5
         RETURNING *`,
        [business_name, business_description, business_phone, business_email, userId]
    );

    return result.rows[0];
};
