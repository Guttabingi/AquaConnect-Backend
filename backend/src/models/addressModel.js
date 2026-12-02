
import pool from '../config/db.js';

// Add a new customer address
export const createAddress = async (customerId, addressData) => {
    const {
        label,
        address_line,
        city,
        state,
        landmark,
        is_default
    } = addressData;

    const query = `
        INSERT INTO customer_addresses (
            customer_id,
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
    `;

    const values = [
        customerId,
        label || null,
        address_line,
        city,
        state || null,
        landmark || null,
        is_default || false
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};
