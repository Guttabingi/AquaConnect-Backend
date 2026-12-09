import pool from '../config/db.js';

// Add a supplier to customer favourites
export const addFavoriteSupplier = async (customerId, supplierId) => {
    const supplierResult = await pool.query(
        `SELECT id
         FROM supplier_profiles
         WHERE id = $1
           AND verification_status = 'verified'`,
        [supplierId]
    );

    if (supplierResult.rows.length === 0) {
        const error = new Error('Verified supplier not found.');
        error.code = 'SUPPLIER_NOT_FOUND';
        throw error;
    }

    try {
        const result = await pool.query(
            `INSERT INTO customer_favorite_suppliers
                (customer_id, supplier_id)
             VALUES ($1, $2)
             RETURNING *`,
            [customerId, supplierId]
        );

        return result.rows[0];

    } catch (error) {
        if (error.code === '23505') {
            error.code = 'FAVORITE_ALREADY_EXISTS';
        }

        throw error;
    }
};

// Get all suppliers saved by a customer
export const getFavoriteSuppliers = async (customerId) => {
    const result = await pool.query(
        `SELECT
            s.id AS supplier_id,
            s.business_name,
            s.business_description,
            s.business_phone,
            s.business_email,
            s.is_available,
            s.verification_status,
            f.created_at AS favorited_at
         FROM customer_favorite_suppliers f
         JOIN supplier_profiles s ON s.id = f.supplier_id
         WHERE f.customer_id = $1
         ORDER BY f.created_at DESC`,
        [customerId]
    );

    return result.rows;
};

// Remove a supplier from customer favourites
export const removeFavoriteSupplier = async (customerId, supplierId) => {
    const result = await pool.query(
        `DELETE FROM customer_favorite_suppliers
         WHERE customer_id = $1
           AND supplier_id = $2
         RETURNING *`,
        [customerId, supplierId]
    );

    return result.rows[0] || null;
};
