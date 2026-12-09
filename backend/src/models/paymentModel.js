import pool from '../config/db.js';

// Select or update a payment method for a customer's order
export const createOrderPayment = async (
    customerId,
    orderId,
    paymentMethod
) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Confirm order ownership and retrieve the actual order amount
        const orderResult = await client.query(
            `SELECT id, total_amount, status
             FROM orders
             WHERE id = $1 AND customer_id = $2
             FOR UPDATE`,
            [orderId, customerId]
        );

        if (orderResult.rows.length === 0) {
            const error = new Error('Order not found.');
            error.code = 'ORDER_NOT_FOUND';
            throw error;
        }

        const order = orderResult.rows[0];

        if (order.status === 'cancelled') {
            const error = new Error('Cannot make payment for a cancelled order.');
            error.code = 'ORDER_CANCELLED';
            throw error;
        }

        // Check whether a payment record already exists
        const existingResult = await client.query(
            `SELECT *
             FROM payments
             WHERE order_id = $1
             FOR UPDATE`,
            [orderId]
        );

        let payment;

        if (existingResult.rows.length > 0) {
            const existingPayment = existingResult.rows[0];

            if (existingPayment.status !== 'pending') {
                const error = new Error(
                    'The payment has already been processed.'
                );
                error.code = 'PAYMENT_ALREADY_PROCESSED';
                throw error;
            }

            const updateResult = await client.query(
                `UPDATE payments
                 SET payment_method = $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE order_id = $2
                 RETURNING *`,
                [paymentMethod, orderId]
            );

            payment = updateResult.rows[0];

        } else {
            const insertResult = await client.query(
                `INSERT INTO payments
                    (order_id, customer_id, payment_method, amount)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [
                    orderId,
                    customerId,
                    paymentMethod,
                    order.total_amount
                ]
            );

            payment = insertResult.rows[0];
        }

        await client.query('COMMIT');

        return payment;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

// Get payment information belonging to a customer's order
export const getCustomerOrderPayment = async (
    customerId,
    orderId
) => {
    const result = await pool.query(
        `SELECT
            p.id,
            p.order_id,
            p.payment_method,
            p.amount,
            p.status,
            p.provider_reference,
            p.paid_at,
            p.created_at,
            p.updated_at
         FROM payments p
         JOIN orders o ON o.id = p.order_id
         WHERE p.order_id = $1
           AND p.customer_id = $2
           AND o.customer_id = $2`,
        [orderId, customerId]
    );

    return result.rows[0] || null;
};
