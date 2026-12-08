
import pool from '../config/db.js';

// Add a new customer address
export const createAddress = async (customerId, addressData) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const {
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        } = addressData;

        // Remove the previous default address if this one is default
        if (is_default === true) {
            await client.query(
                `UPDATE customer_addresses
                 SET is_default = false,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE customer_id = $1`,
                [customerId]
            );
        }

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
            is_default === true
        ];

        const result = await client.query(query, values);

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

// Get all addresses belonging to a customer
export const getCustomerAddresses = async (customerId) => {
    const query = `
        SELECT *
        FROM customer_addresses
        WHERE customer_id = $1
        ORDER BY is_default DESC, created_at DESC
    `;

    const result = await pool.query(query, [customerId]);

    return result.rows;
};

// Update a customer's existing address
export const updateAddress = async (customerId, addressId, addressData) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const {
            label,
            address_line,
            city,
            state,
            landmark,
            is_default
        } = addressData;

        // Clear the previous default address if necessary
        if (is_default === true) {
            await client.query(
                `UPDATE customer_addresses
                 SET is_default = false,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE customer_id = $1`,
                [customerId]
            );
        }

        const query = `
            UPDATE customer_addresses
            SET label = $3,
                address_line = $4,
                city = $5,
                state = $6,
                landmark = $7,
                is_default = $8,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND customer_id = $2
            RETURNING *
        `;

        const values = [
            addressId,
            customerId,
            label || null,
            address_line,
            city,
            state || null,
            landmark || null,
            is_default === true
        ];

        const result = await client.query(query, values);

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

// Delete a customer's address
export const deleteAddress = async (customerId, addressId) => {
    const query = `
        DELETE FROM customer_addresses
        WHERE customer_id = $1 AND id = $2
        RETURNING *
    `;

    const result = await pool.query(query, [
        customerId,
        addressId
    ]);

    return result.rows[0];
};