import pool from '../config/db.js';

// Joins SQL lines into one string
const sql = (...lines) => lines.join(' ');

export const findSupplierByUserId = async (userId) => {
    const result = await pool.query(
        sql(
            'SELECT id, business_name, verification_status',
            'FROM supplier_profiles WHERE user_id = $1'
        ),
        [userId]
    );
    return result.rows[0];
};

export const getLatestVerification = async (supplierId) => {
    const result = await pool.query(
        sql(
            'SELECT id, business_registration_no, nafdac_registration_no, water_source, water_source_details,',
            'vehicle_details, (evidence_path IS NOT NULL) AS has_evidence,',
            'status, review_notes, submitted_at, reviewed_at',
            'FROM supplier_verifications',
            'WHERE supplier_id = $1',
            'ORDER BY submitted_at DESC, id DESC',
            'LIMIT 1'
        ),
        [supplierId]
    );
    return result.rows[0];
};

export const createVerification = async (supplierId, data) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const result = await client.query(
            sql(
                'INSERT INTO supplier_verifications',
                '(supplier_id, business_registration_no, nafdac_registration_no, water_source,',
                'water_source_details, vehicle_details, evidence_path)',
                'VALUES ($1, $2, $3, $4, $5, $6, $7)',
                'RETURNING id, status, submitted_at'
            ),
            [
                supplierId,
                data.business_registration_no,
                data.nafdac_registration_no,
                data.water_source,
                data.water_source_details,
                data.vehicle_details,
                data.evidence_path
            ]
        );

        await client.query(
            "UPDATE supplier_profiles SET verification_status = 'pending' WHERE id = $1",
            [supplierId]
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