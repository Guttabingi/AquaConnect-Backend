
import pool from '../config/db.js';

// Get all orders belonging to the logged-in supplier
export const getSupplierOrders = async (userId, status = null) => {
    const result = await pool.query(
        `SELECT
            o.id AS order_id,
            o.total_amount,
            o.status,
            o.created_at,
            c.full_name AS customer_name,
            c.phone AS customer_phone,
            a.address_line,
            a.city,
            a.state,
            a.landmark,
            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'product_name', sp.product_name,
                        'water_type', sp.water_type,
                        'unit', sp.unit,
                        'quantity', oi.quantity,
                        'unit_price', oi.unit_price,
                        'subtotal', oi.subtotal
                    )
                ) FILTER (WHERE oi.id IS NOT NULL),
                '[]'
            ) AS items
        FROM orders o
        JOIN supplier_profiles s ON s.id = o.supplier_id
        JOIN users c ON c.id = o.customer_id
        JOIN customer_addresses a ON a.id = o.address_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        LEFT JOIN supplier_products sp ON sp.id = oi.supplier_product_id
        WHERE s.user_id = $1
        AND ($2::varchar IS NULL OR o.status = $2)
        GROUP BY o.id, c.id, a.id
        ORDER BY o.created_at DESC`,
        [userId, status]
    );

    return result.rows;
};

// Get one order belonging to the logged-in supplier
export const getSupplierOrderById = async (userId, orderId) => {
    const result = await pool.query(
        `SELECT
            o.id AS order_id,
            o.total_amount,
            o.status,
            o.created_at,
            o.updated_at,
            c.full_name AS customer_name,
            c.phone AS customer_phone,
            a.address_line,
            a.city,
            a.state,
            a.landmark,
            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'product_name', sp.product_name,
                        'water_type', sp.water_type,
                        'unit', sp.unit,
                        'quantity', oi.quantity,
                        'unit_price', oi.unit_price,
                        'subtotal', oi.subtotal
                    )
                ) FILTER (WHERE oi.id IS NOT NULL),
                '[]'
            ) AS items
        FROM orders o
        JOIN supplier_profiles s ON s.id = o.supplier_id
        JOIN users c ON c.id = o.customer_id
        JOIN customer_addresses a ON a.id = o.address_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        LEFT JOIN supplier_products sp ON sp.id = oi.supplier_product_id
        WHERE s.user_id = $1 AND o.id = $2
        GROUP BY o.id, c.id, a.id`,
        [userId, orderId]
    );

    return result.rows[0];
};

// Update an order's status and save tracking history
export const updateSupplierOrderStatus = async (userId, orderId, newStatus) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await client.query(
            `UPDATE orders o
             SET status = $1,
                 updated_at = CURRENT_TIMESTAMP
             FROM supplier_profiles s
             WHERE s.id = o.supplier_id
               AND s.user_id = $2
               AND o.id = $3
             RETURNING o.*`,
            [newStatus, userId, orderId]
        );

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query(
            `INSERT INTO order_status_history
                (order_id, status, note, updated_by)
             VALUES ($1, $2, $3, $4)`,
            [
                orderId,
                newStatus,
                `Order status updated to ${newStatus}.`,
                userId
            ]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};
