CREATE TABLE IF NOT EXISTS supplier_vehicles (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  plate_number VARCHAR(30) NOT NULL UNIQUE,
  vehicle_type VARCHAR(50),
  capacity_litres NUMERIC(10,2) NOT NULL CHECK (capacity_litres > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','inactive','unavailable'))
);