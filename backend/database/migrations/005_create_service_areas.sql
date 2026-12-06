CREATE TABLE IF NOT EXISTS service_areas (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  city VARCHAR(100),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS supplier_service_areas (
  supplier_id INTEGER NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  service_area_id INTEGER NOT NULL REFERENCES service_areas(id),
  delivery_fee NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  PRIMARY KEY (supplier_id, service_area_id)
);