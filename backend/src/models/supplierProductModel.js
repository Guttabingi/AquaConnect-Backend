
import pool from '../config/db.js';

// Add a product for the logged-in supplier
export const createSupplierProduct = async (userId, product) => {
    const {
        product_name,
        water_type,
        unit,
        price,
        description
    } = product;

    const result = await pool.query(
        `INSERT INTO supplier_products
            (supplier_id, product_name, water_type, unit, price, description)
         SELECT id, $2, $3, $4, $5, $6
         FROM supplier_profiles
         WHERE user_id = $1
         RETURNING *`,
        [userId, product_name, water_type, unit, price, description || null]
    );

    return result.rows[0];
};

// Get products belonging to the logged-in supplier
export const getSupplierProducts = async (userId) => {
    const result = await pool.query(
        `SELECT sp.*
         FROM supplier_products sp
         JOIN supplier_profiles s ON s.id = sp.supplier_id
         WHERE s.user_id = $1
         ORDER BY sp.created_at DESC`,
        [userId]
    );

    return result.rows;
};

// Update a supplier's own product
export const updateSupplierProduct = async (userId, productId, product) => {
    const {
        product_name,
        water_type,
        unit,
        price,
        description
    } = product;

    const result = await pool.query(
        `UPDATE supplier_products sp
         SET product_name = $1,
             water_type = $2,
             unit = $3,
             price = $4,
             description = $5,
             updated_at = CURRENT_TIMESTAMP
         WHERE sp.id = $6
           AND sp.supplier_id = (
               SELECT id FROM supplier_profiles WHERE user_id = $7
           )
         RETURNING *`,
        [
            product_name,
            water_type,
            unit,
            price,
            description || null,
            productId,
            userId
        ]
    );

    return result.rows[0];
};

// Change product availability
export const updateProductAvailability = async (
    userId,
    productId,
    isAvailable
) => {
    const result = await pool.query(
        `UPDATE supplier_products sp
         SET is_available = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE sp.id = $2
           AND sp.supplier_id = (
               SELECT id FROM supplier_profiles WHERE user_id = $3
           )
         RETURNING *`,
        [isAvailable, productId, userId]
    );

    return result.rows[0];
};
