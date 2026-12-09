import pool from '../config/db.js';

// Submit a review for a delivered order
export const createOrderReview = async (
    customerId,
    orderId,
    rating,
    comment
) => {
    // Confirm that the order belongs to this customer
    const orderResult = await pool.query(
        `SELECT id, status
         FROM orders
         WHERE id = $1 AND customer_id = $2`,
        [orderId, customerId]
    );

    if (orderResult.rows.length === 0) {
        const error = new Error('Order not found.');
        error.code = 'ORDER_NOT_FOUND';
        throw error;
    }

    if (orderResult.rows[0].status !== 'delivered') {
        const error = new Error('You can only review delivered orders.');
        error.code = 'ORDER_NOT_DELIVERED';
        throw error;
    }

    try {
        const result = await pool.query(
            `INSERT INTO order_reviews
                (order_id, customer_id, rating, comment)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [orderId, customerId, rating, comment || null]
        );

        return result.rows[0];

    } catch (error) {
        if (error.code === '23505') {
            error.code = 'REVIEW_ALREADY_EXISTS';
        }

        throw error;
    }
};

// Get a customer's review for a specific order
export const getCustomerOrderReview = async (customerId, orderId) => {
    const result = await pool.query(
        `SELECT
            r.id,
            r.order_id,
            r.rating,
            r.comment,
            r.created_at,
            r.updated_at
         FROM order_reviews r
         JOIN orders o ON o.id = r.order_id
         WHERE r.order_id = $1
           AND r.customer_id = $2
           AND o.customer_id = $2`,
        [orderId, customerId]
    );

    return result.rows[0] || null;
};
