import pool from '../config/db.js';

// Joins SQL lines into one string
const sql = (...lines) => lines.join(' ');

// ---------- Water types ----------
export const listWaterTypes = async (includeInactive) => {
    const result = await pool.query(
        sql(
            'SELECT id, name, description, is_active FROM water_types',
            'WHERE ($1::boolean OR is_active)',
            'ORDER BY name'
        ),
        [includeInactive]
    );
    return result.rows;
};

export const createWaterType = async (name, description) => {
    const result = await pool.query(
        'INSERT INTO water_types (name, description) VALUES ($1, $2) RETURNING *',
        [name, description]
    );
    return result.rows[0];
};

export const updateWaterType = async (id, fields) => {
    const result = await pool.query(
        sql(
            'UPDATE water_types SET name = COALESCE($1, name),',
            'description = COALESCE($2, description), is_active = COALESCE($3, is_active)',
            'WHERE id = $4 RETURNING *'
        ),
        [fields.name, fields.description, fields.is_active, id]
    );
    return result.rows[0];
};

// ---------- Units ----------
export const listUnits = async (includeInactive) => {
    const result = await pool.query(
        sql(
            'SELECT id, name, abbreviation, quantity_litres, is_active FROM units',
            'WHERE ($1::boolean OR is_active)',
            'ORDER BY quantity_litres'
        ),
        [includeInactive]
    );
    return result.rows;
};

export const createUnit = async (name, abbreviation, quantityLitres) => {
    const result = await pool.query(
        'INSERT INTO units (name, abbreviation, quantity_litres) VALUES ($1, $2, $3) RETURNING *',
        [name, abbreviation, quantityLitres]
    );
    return result.rows[0];
};

export const updateUnit = async (id, fields) => {
    const result = await pool.query(
        sql(
            'UPDATE units SET name = COALESCE($1, name), abbreviation = COALESCE($2, abbreviation),',
            'quantity_litres = COALESCE($3, quantity_litres), is_active = COALESCE($4, is_active)',
            'WHERE id = $5 RETURNING *'
        ),
        [fields.name, fields.abbreviation, fields.quantity_litres, fields.is_active, id]
    );
    return result.rows[0];
};

// ---------- Service areas ----------
export const listAreas = async (includeInactive, city) => {
    const result = await pool.query(
        sql(
            'SELECT id, name, city, is_active FROM service_areas',
            'WHERE ($1::boolean OR is_active) AND ($2::varchar IS NULL OR city = $2)',
            'ORDER BY city, name'
        ),
        [includeInactive, city]
    );
    return result.rows;
};

export const createArea = async (name, city) => {
    const result = await pool.query(
        'INSERT INTO service_areas (name, city) VALUES ($1, $2) RETURNING *',
        [name, city]
    );
    return result.rows[0];
};

export const updateArea = async (id, fields) => {
    const result = await pool.query(
        sql(
            'UPDATE service_areas SET name = COALESCE($1, name), city = COALESCE($2, city),',
            'is_active = COALESCE($3, is_active)',
            'WHERE id = $4 RETURNING *'
        ),
        [fields.name, fields.city, fields.is_active, id]
    );
    return result.rows[0];
};