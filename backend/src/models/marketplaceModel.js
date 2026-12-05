
import pool from '../config/db.js';

// Browse products from verified and available suppliers
export const getMarketplaceProducts = async (filters = {}) => {
    const { water_type, unit } = filters;

    const result = await pool.query(
        `SELECT
            sp.id AS product_id,
            sp.product_name,
            sp.water_type,
            sp.unit,
            sp.price,
            sp.description AS product_description,
            s.id AS supplier_id,
            s.business_name,
            s.business_description,
            s.business_phone,
            s.business_email
         FROM supplier_products sp
         JOIN supplier_profiles s ON s.id = sp.supplier_id
         WHERE s.verification_status = 'verified'
           AND s.is_available = TRUE
           AND sp.is_available = TRUE
           AND ($1::varchar IS NULL OR LOWER(sp.water_type) = LOWER($1))
           AND ($2::varchar IS NULL OR LOWER(sp.unit) = LOWER($2))
         ORDER BY sp.price ASC`,
        [water_type || null, unit || null]
    );

    return result.rows;
};

// Get details of one marketplace product
export const getMarketplaceProductById = async (productId) => {
    const result = await pool.query(
        `SELECT
            sp.id AS product_id,
            sp.product_name,
            sp.water_type,
            sp.unit,
            sp.price,
            sp.description AS product_description,
            s.id AS supplier_id,
            s.business_name,
            s.business_description,
            s.business_phone,
            s.business_email
         FROM supplier_products sp
         JOIN supplier_profiles s ON s.id = sp.supplier_id
         WHERE sp.id = $1
           AND s.verification_status = 'verified'
           AND s.is_available = TRUE
           AND sp.is_available = TRUE`,
        [productId]
    );

    return result.rows[0];
};
