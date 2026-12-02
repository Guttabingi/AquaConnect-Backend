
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
