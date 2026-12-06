CREATE TABLE IF NOT EXISTS supplier_availability (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  slot_start TIME NOT NULL,
  slot_end TIME NOT NULL,
  capacity_litres NUMERIC(12,2) NOT NULL CHECK (capacity_litres >= 0),
  CHECK (slot_end > slot_start)
);