import {
    listWaterTypes, createWaterType, updateWaterType,
    listUnits, createUnit, updateUnit,
    listAreas, createArea, updateArea
} from '../models/referenceDataModel.js';

const isIntId = (value) => /^\d+$/.test(value);

// Trimmed text, or null when empty or longer than max
const text = (value, max) => {
    const t = typeof value === 'string' ? value.trim() : '';
    return t.length > 0 && t.length <= max ? t : null;
};

const serverError = (res, label, error) => {
    if (error.code === '23505') {
        return res.status(409).json({ success: false, message: 'This record already exists.' });
    }
    console.error(label, error);
    return res.status(500).json({ success: false, message: 'Something went wrong.' });
};

const badRequest = (res, errors) =>
    res.status(400).json({ success: false, message: 'Validation failed.', errors });

const notFoundItem = (res, label) =>
    res.status(404).json({ success: false, message: label + ' not found.' });

// ---------- Public lists (active items only) ----------
export const getWaterTypes = async (req, res) => {
    try {
        const items = await listWaterTypes(false);
        return res.status(200).json({ success: true, count: items.length, water_types: items });
    } catch (error) {
        return serverError(res, 'Get water types error:', error);
    }
};

export const getUnits = async (req, res) => {
    try {
        const items = await listUnits(false);
        return res.status(200).json({ success: true, count: items.length, units: items });
    } catch (error) {
        return serverError(res, 'Get units error:', error);
    }
};

export const getServiceAreas = async (req, res) => {
    try {
        const city = text(req.query.city, 100);
        const items = await listAreas(false, city);
        return res.status(200).json({ success: true, count: items.length, service_areas: items });
    } catch (error) {
        return serverError(res, 'Get service areas error:', error);
    }
};

// ---------- Admin: water types ----------
export const adminListWaterTypes = async (req, res) => {
    try {
        const items = await listWaterTypes(true);
        return res.status(200).json({ success: true, count: items.length, water_types: items });
    } catch (error) {
        return serverError(res, 'Admin list water types error:', error);
    }
};
export const adminCreateWaterType = async (req, res) => {
    try {
        const body = req.body ?? {};
        const name = text(body.name, 100);
        const description = text(body.description, 500);

        if (!name) return badRequest(res, ['name is required (up to 100 characters).']);

        const item = await createWaterType(name, description);
        return res.status(201).json({ success: true, message: 'Water type created.', water_type: item });
    } catch (error) {
        return serverError(res, 'Create water type error:', error);
    }
};

export const adminUpdateWaterType = async (req, res) => {
    try {
        if (!isIntId(req.params.id)) return badRequest(res, ['Invalid id.']);

        const body = req.body ?? {};
        const errors = [];
        const fields = { name: null, description: null, is_active: null };

        if (body.name !== undefined) {
            fields.name = text(body.name, 100);
            if (!fields.name) errors.push('name must be 1 to 100 characters.');
        }
        if (body.description !== undefined) {
            fields.description = text(body.description, 500);
            if (!fields.description) errors.push('description must be 1 to 500 characters.');
        }
        if (body.is_active !== undefined) {
            if (typeof body.is_active !== 'boolean') errors.push('is_active must be true or false.');
            else fields.is_active = body.is_active;
        }
        if (errors.length === 0 && Object.values(fields).every((v) => v === null)) {
            errors.push('Send at least one field to update.');
        }
        if (errors.length > 0) return badRequest(res, errors);

        const item = await updateWaterType(req.params.id, fields);
        if (!item) return notFoundItem(res, 'Water type');
        return res.status(200).json({ success: true, message: 'Water type updated.', water_type: item });
    } catch (error) {
        return serverError(res, 'Update water type error:', error);
    }
};

// Deactivates only, so existing records keep their history
export const adminDeactivateWaterType = async (req, res) => {
    try {
        if (!isIntId(req.params.id)) return badRequest(res, ['Invalid id.']);

        const item = await updateWaterType(req.params.id, { name: null, description: null, is_active: false });
        if (!item) return notFoundItem(res, 'Water type');
        return res.status(200).json({ success: true, message: 'Water type deactivated.' });
    } catch (error) {
        return serverError(res, 'Deactivate water type error:', error);
    }
};

// ---------- Admin: units ----------
export const adminListUnits = async (req, res) => {
    try {
        const items = await listUnits(true);
        return res.status(200).json({ success: true, count: items.length, units: items });
    } catch (error) {
        return serverError(res, 'Admin list units error:', error);
    }
};

export const adminCreateUnit = async (req, res) => {
    try {
        const body = req.body ?? {};
        const name = text(body.name, 100);
        const abbreviation = text(body.abbreviation, 20);
        const litres = Number(body.quantity_litres);
        const errors = [];

        if (!name) errors.push('name is required (up to 100 characters).');
        if (!(litres > 0 && litres <= 1000000)) errors.push('quantity_litres must be greater than 0.');
        if (errors.length > 0) return badRequest(res, errors);

        const item = await createUnit(name, abbreviation, litres);
        return res.status(201).json({ success: true, message: 'Unit created.', unit: item });
    } catch (error) {
        return serverError(res, 'Create unit error:', error);
    }
};

export const adminUpdateUnit = async (req, res) => {
    try {
        if (!isIntId(req.params.id)) return badRequest(res, ['Invalid id.']);

        const body = req.body ?? {};
        const errors = [];
        const fields = { name: null, abbreviation: null, quantity_litres: null, is_active: null };
        if (body.name !== undefined) {
            fields.name = text(body.name, 100);
            if (!fields.name) errors.push('name must be 1 to 100 characters.');
        }
        if (body.abbreviation !== undefined) {
            fields.abbreviation = text(body.abbreviation, 20);
            if (!fields.abbreviation) errors.push('abbreviation must be 1 to 20 characters.');
        }
        if (body.quantity_litres !== undefined) {
            const litres = Number(body.quantity_litres);
            if (litres > 0 && litres <= 1000000) fields.quantity_litres = litres;
            else errors.push('quantity_litres must be greater than 0.');
        }
        if (body.is_active !== undefined) {
            if (typeof body.is_active !== 'boolean') errors.push('is_active must be true or false.');
            else fields.is_active = body.is_active;
        }
        if (errors.length === 0 && Object.values(fields).every((v) => v === null)) {
            errors.push('Send at least one field to update.');
        }
        if (errors.length > 0) return badRequest(res, errors);

        const item = await updateUnit(req.params.id, fields);
        if (!item) return notFoundItem(res, 'Unit');
        return res.status(200).json({ success: true, message: 'Unit updated.', unit: item });
    } catch (error) {
        return serverError(res, 'Update unit error:', error);
    }
};
// ---------- Admin: service areas ----------
export const adminListAreas = async (req, res) => {
    try {
        const city = text(req.query.city, 100);
        const items = await listAreas(true, city);
        return res.status(200).json({ success: true, count: items.length, service_areas: items });
    } catch (error) {
        return serverError(res, 'Admin list service areas error:', error);
    }
};

export const adminCreateArea = async (req, res) => {
    try {
        const body = req.body ?? {};
        const name = text(body.name, 120);
        const city = body.city === undefined ? 'Lagos' : text(body.city, 100);
        const errors = [];

        if (!name) errors.push('name is required (up to 120 characters).');
        if (!city) errors.push('city must be 1 to 100 characters.');
        if (errors.length > 0) return badRequest(res, errors);

        const item = await createArea(name, city);
        return res.status(201).json({ success: true, message: 'Service area created.', service_area: item });
    } catch (error) {
        return serverError(res, 'Create service area error:', error);
    }
};

export const adminUpdateArea = async (req, res) => {
    try {
        if (!isIntId(req.params.id)) return badRequest(res, ['Invalid id.']);

        const body = req.body ?? {};
        const errors = [];
        const fields = { name: null, city: null, is_active: null };

        if (body.name !== undefined) {
            fields.name = text(body.name, 120);
            if (!fields.name) errors.push('name must be 1 to 120 characters.');
        }
        if (body.city !== undefined) {
            fields.city = text(body.city, 100);
            if (!fields.city) errors.push('city must be 1 to 100 characters.');
        }
        if (body.is_active !== undefined) {
            if (typeof body.is_active !== 'boolean') errors.push('is_active must be true or false.');
            else fields.is_active = body.is_active;
        }
        if (errors.length === 0 && Object.values(fields).every((v) => v === null)) {
            errors.push('Send at least one field to update.');
        }
        if (errors.length > 0) return badRequest(res, errors);

        const item = await updateArea(req.params.id, fields);
        if (!item) return notFoundItem(res, 'Service area');
        return res.status(200).json({ success: true, message: 'Service area updated.', service_area: item });
    } catch (error) {
        return serverError(res, 'Update service area error:', error);
    }
};

export const adminDeactivateArea = async (req, res) => {
    try {
        if (!isIntId(req.params.id)) return badRequest(res, ['Invalid id.']);

        const item = await updateArea(req.params.id, { name: null, city: null, is_active: false });
        if (!item) return notFoundItem(res, 'Service area');
        return res.status(200).json({ success: true, message: 'Service area deactivated.' });
    } catch (error) {
        return serverError(res, 'Deactivate service area error:', error);
    }
};