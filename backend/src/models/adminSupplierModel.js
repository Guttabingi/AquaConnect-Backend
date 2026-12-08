import pool from '../config/db.js';

// Joins SQL lines into one string
const sql = (...lines) => lines.join(' ');

export const getSuppliers = async (status = null) => {
    const result = await pool.query(
        sql(
            'SELECT s.*, u.full_name AS owner_name, u.email AS owner_email, u.phone AS owner_phone',
            'FROM supplier_profiles s',
            'JOIN users u ON u.id = s.user_id',
            'WHERE ($1::varchar IS NULL OR s.verification_status = $1)',
            'ORDER BY s.id DESC'
        ),
        [status]
    );
    return result.rows;
};

export const getPendingSuppliers = async () => {
    const result = await pool.query(
        sql(
            'SELECT s.id AS supplier_id, s.business_name,',
            'v.id AS verification_id, v.water_source, v.submitted_at',
            'FROM supplier_verifications v',
            'JOIN supplier_profiles s ON s.id = v.supplier_id',
            "WHERE v.status = 'pending'",
            'ORDER BY v.submitted_at ASC'
        )
    );
    return result.rows;
};

export const getSupplierVerificationDetails = async (supplierId) => {
    const result = await pool.query(
        sql(
            'SELECT s.*, u.full_name AS owner_name, u.email AS owner_email, u.phone AS owner_phone,',
            'v.id AS verification_id, v.business_registration_no, v.nafdac_registration_no, v.water_source,',
            'v.water_source_details, v.vehicle_details,',
            '(v.evidence_path IS NOT NULL) AS has_evidence,',
            'v.status AS review_status, v.review_notes, v.reviewed_by,',
            'v.submitted_at, v.reviewed_at',
            'FROM supplier_profiles s',
            'JOIN users u ON u.id = s.user_id',
            'LEFT JOIN LATERAL (',
            'SELECT * FROM supplier_verifications',
            'WHERE supplier_id = s.id',
            'ORDER BY submitted_at DESC, id DESC',
            'LIMIT 1',
            ') v ON TRUE',
            'WHERE s.id = $1'
        ),
        [supplierId]
    );
    return result.rows[0];
};

export const getEvidencePath = async (supplierId) => {
    const result = await pool.query(
        sql(
            'SELECT evidence_path FROM supplier_verifications',
            'WHERE supplier_id = $1 AND evidence_path IS NOT NULL',
            'ORDER BY submitted_at DESC, id DESC',
            'LIMIT 1'
        ),
        [supplierId]
    );
    return result.rows[0] ? result.rows[0].evidence_path : null;
};

// Approve or reject the pending submission. Returns null if none is pending.
// The profile is stored as "verified" (the team's word) or "rejected".
export const reviewVerification = async (supplierId, adminId, status, notes) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const pending = await client.query(
            sql(
                'SELECT id FROM supplier_verifications',
                "WHERE supplier_id = $1 AND status = 'pending'",
                'ORDER BY submitted_at DESC',
                'LIMIT 1',
                'FOR UPDATE'
            ),
            [supplierId]
        );

        if (!pending.rows[0]) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query(
            sql(
                'UPDATE supplier_verifications',
                'SET status = $1, review_notes = $2, reviewed_by = $3, reviewed_at = NOW()',
                'WHERE id = $4'
            ),
            [status, notes, adminId, pending.rows[0].id]
        );

        const updated = await client.query(
            sql(
                'UPDATE supplier_profiles SET verification_status = $1',
                'WHERE id = $2',
                'RETURNING id, verification_status'
            ),
            [status === 'approved' ? 'verified' : 'rejected', supplierId]
        );

        await client.query('COMMIT');
        return updated.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};