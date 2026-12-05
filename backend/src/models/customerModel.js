
import pool from '../config/db.js';

// Get a customer's profile using their user ID
export const getCustomerById = async (userId) => {
    const query = `
        SELECT
            id,
            full_name,
            email,
            phone,
            role,
            created_at
        FROM users
        WHERE id = $1
          AND role = 'customer'
          AND is_active = TRUE
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0];
};

// Update a customer's profile
export const updateCustomerProfile = async (
    userId,
    { full_name, email, phone }
) => {
    const query = `
        UPDATE users
        SET
            full_name = $1,
            email = $2,
            phone = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
          AND role = 'customer'
          AND is_active = TRUE
        RETURNING
            id,
            full_name,
            email,
            phone,
            role,
            created_at,
            updated_at
    `;

    const result = await pool.query(query, [
        full_name,
        email,
        phone,
        userId
    ]);

    return result.rows[0];
};
