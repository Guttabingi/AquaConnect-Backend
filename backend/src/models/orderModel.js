
import pool from '../config/db.js';

// Create a new customer order
export const createCustomerOrder = async (customerId, addressId, items) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Confirm that the delivery address belongs to this customer
        const addressResult = await client.query(
            `SELECT id
             FROM customer_addresses
             WHERE id = $1 AND customer_id = $2`,
            [addressId, customerId]
        );

        if (addressResult.rows.length === 0) {
            const error = new Error('Delivery address not found.');
            error.code = 'ADDRESS_NOT_FOUND';
            throw error;
        }

        // 2. Validate the requested products
        const productIds = items.map(item => item.supplier_product_id);

        if (new Set(productIds).size !== productIds.length) {
            const error = new Error('Duplicate products are not allowed in one order.');
            error.code = 'DUPLICATE_PRODUCTS';
            throw error;
        }

        const productResult = await client.query(
            `SELECT
                sp.id,
                sp.supplier_id,
                sp.price,
                sp.is_available,
                s.verification_status,
                s.is_available AS supplier_available
             FROM supplier_products sp
             JOIN supplier_profiles s ON sp.supplier_id = s.id
             WHERE sp.id = ANY($1::uuid[])`,
            [productIds]
        );

        if (productResult.rows.length !== productIds.length) {
            const error = new Error('One or more products were not found.');
            error.code = 'PRODUCT_NOT_FOUND';
            throw error;
        }

        // 3. Ensure all products belong to the same supplier
        const supplierIds = [
            ...new Set(productResult.rows.map(product => product.supplier_id))
        ];

        if (supplierIds.length !== 1) {
            const error = new Error('All products in an order must belong to one supplier.');
            error.code = 'MIXED_SUPPLIERS';
            throw error;
        }

        // 4. Confirm supplier is verified and available
        const supplier = productResult.rows[0];

        if (
            supplier.verification_status !== 'verified' ||
            !supplier.supplier_available
        ) {
            const error = new Error('This supplier is not currently available.');
            error.code = 'SUPPLIER_UNAVAILABLE';
            throw error;
        }

        // 5. Calculate order items using prices stored in the database
        let totalAmount = 0;

        const orderItems = items.map(item => {
            const product = productResult.rows.find(
                row => row.id === item.supplier_product_id
            );

            if (!product.is_available) {
                const error = new Error('One or more products are unavailable.');
                error.code = 'PRODUCT_UNAVAILABLE';
                throw error;
            }

            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                const error = new Error('Product quantities must be positive whole numbers.');
                error.code = 'INVALID_QUANTITY';
                throw error;
            }

            const unitPrice = Number(product.price);
            const subtotal = Number((unitPrice * quantity).toFixed(2));

            totalAmount += subtotal;

            return {
                supplier_product_id: product.id,
                quantity,
                unit_price: unitPrice,
                subtotal
            };
        });

        totalAmount = Number(totalAmount.toFixed(2));

        // 6. Create the order
        const orderResult = await client.query(
            `INSERT INTO orders
                (customer_id, supplier_id, address_id, total_amount)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [customerId, supplierIds[0], addressId, totalAmount]
        );

        const order = orderResult.rows[0];

        // 7. Save each item belonging to the order
        for (const item of orderItems) {
            await client.query(
                `INSERT INTO order_items
                    (order_id, supplier_product_id, quantity, unit_price, subtotal)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    order.id,
                    item.supplier_product_id,
                    item.quantity,
                    item.unit_price,
                    item.subtotal
                ]
            );
        }

        // 8. Record the initial order status for delivery tracking
        await client.query(
            `INSERT INTO order_status_history
                (order_id, status, note, updated_by)
             VALUES ($1, $2, $3, $4)`,
            [
                order.id,
                'pending',
                'Order placed successfully.',
                customerId
            ]
        );

        await client.query('COMMIT');

        return {
            ...order,
            items: orderItems
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};


// Get all orders belonging to a customer
export const getCustomerOrders = async (customerId) => {
    const result = await pool.query(
        `SELECT
            o.id,
            o.total_amount,
            o.status,
            o.created_at,
            s.business_name AS supplier_name,
            ca.address_line,
            ca.city
         FROM orders o
         JOIN supplier_profiles s ON o.supplier_id = s.id
         JOIN customer_addresses ca ON o.address_id = ca.id
         WHERE o.customer_id = $1
         ORDER BY o.created_at DESC`,
        [customerId]
    );

    return result.rows;
};


// Get details of one order belonging to a customer
export const getCustomerOrderById = async (customerId, orderId) => {
    const orderResult = await pool.query(
        `SELECT
            o.id,
            o.total_amount,
            o.status,
            o.created_at,
            o.updated_at,
            s.business_name AS supplier_name,
            ca.label AS address_label,
            ca.address_line,
            ca.city,
            ca.state,
            ca.landmark
         FROM orders o
         JOIN supplier_profiles s ON o.supplier_id = s.id
         JOIN customer_addresses ca ON o.address_id = ca.id
         WHERE o.id = $1 AND o.customer_id = $2`,
        [orderId, customerId]
    );

    if (orderResult.rows.length === 0) {
        return null;
    }

    const itemsResult = await pool.query(
        `SELECT
            oi.id,
            oi.supplier_product_id,
            sp.product_name,
            sp.water_type,
            sp.unit,
            oi.quantity,
            oi.unit_price,
            oi.subtotal
         FROM order_items oi
         JOIN supplier_products sp
            ON oi.supplier_product_id = sp.id
         WHERE oi.order_id = $1`,
        [orderId]
    );

    return {
        ...orderResult.rows[0],
        items: itemsResult.rows
    };
};


// Cancel an order belonging to a customer
export const cancelCustomerOrder = async (customerId, orderId) => {
    const result = await pool.query(
        `UPDATE orders
         SET status = 'cancelled',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
           AND customer_id = $2
           AND status = 'pending'
         RETURNING *`,
        [orderId, customerId]
    );

    return result.rows[0] || null;
};
