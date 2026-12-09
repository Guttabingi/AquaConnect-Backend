import pool from '../config/db.js';

// Joins SQL lines into one string
const sql = (...lines) => lines.join(' ');

export const findActiveArea = async (areaId) => {
    const result = await pool.query(
        'SELECT id FROM service_areas WHERE id = $1 AND is_active',
        [areaId]
    );
    return result.rows[0];
};

// Add an area, or update its delivery fee if it is already linked
export const saveSupplierArea = async (supplierId, areaId, deliveryFee) => {
    const result = await pool.query(
        sql(
            'INSERT INTO supplier_service_areas (supplier_id, service_area_id, delivery_fee)',
            'VALUES ($1, $2, $3)',
            'ON CONFLICT (supplier_id, service_area_id)',
            'DO UPDATE SET delivery_fee = EXCLUDED.delivery_fee',
            'RETURNING service_area_id, delivery_fee'
        ),
        [supplierId, areaId, deliveryFee]
    );
    return result.rows[0];
};

export const listSupplierAreas = async (supplierId) => {
    const result = await pool.query(
        sql(
            'SELECT a.id AS service_area_id, a.name, a.city, a.is_active, sa.delivery_fee',
            'FROM supplier_service_areas sa',
            'JOIN service_areas a ON a.id = sa.service_area_id',
            'WHERE sa.supplier_id = $1',
            'ORDER BY a.city, a.name'
        ),
        [supplierId]
    );
    return result.rows;
};

export const removeSupplierArea = async (supplierId, areaId) => {
    const result = await pool.query(
        sql(
            'DELETE FROM supplier_service_areas',
            'WHERE supplier_id = $1 AND service_area_id = $2',
            'RETURNING service_area_id'
        ),
        [supplierId, areaId]
    );
    return result.rows[0];
};