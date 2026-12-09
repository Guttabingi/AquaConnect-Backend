import pool from '../config/db.js';

// Get tracking information for an order belonging to a customer
export const getCustomerOrderTracking = async (customerId, orderId) => {
    const result = await pool.query(
        `SELECT
            o.id AS order_id,
            o.status AS current_status,
            o.total_amount,
            o.created_at,
            o.updated_at,
            s.business_name AS supplier_name,
            a.address_line,
            a.city,
            a.state,
            COALESCE(
                (
                    SELECT JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'status', h.status,
                            'note', h.note,
                            'created_at', h.created_at
                        )
                        ORDER BY h.created_at ASC, h.id ASC
                    )
                    FROM order_status_history h
                    WHERE h.order_id = o.id
                ),
                '[]'::json
            ) AS tracking_history
        FROM orders o
        JOIN supplier_profiles s
            ON s.id = o.supplier_id
        JOIN customer_addresses a
            ON a.id = o.address_id
        WHERE o.id = $1
          AND o.customer_id = $2`,
        [orderId, customerId]
    );

    return result.rows[0] || null;
};
