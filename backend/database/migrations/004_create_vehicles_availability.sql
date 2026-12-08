BEGIN;

CREATE TABLE IF NOT EXISTS supplier_vehicles (
    id SERIAL PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
    plate_number VARCHAR(30) NOT NULL UNIQUE,
    vehicle_type VARCHAR(50),
    capacity_litres NUMERIC(10,2) NOT NULL CHECK (capacity_litres > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive', 'unavailable')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_supplier_vehicles_supplier
    ON supplier_vehicles (supplier_id);

CREATE TABLE IF NOT EXISTS supplier_availability (
    id SERIAL PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    slot_start TIME NOT NULL,
    slot_end TIME NOT NULL,
    capacity_litres NUMERIC(12,2) NOT NULL CHECK (capacity_litres >= 0),
    CHECK (slot_end > slot_start)
);

CREATE INDEX IF NOT EXISTS idx_supplier_availability_supplier_day
    ON supplier_availability (supplier_id, day_of_week);

COMMIT;