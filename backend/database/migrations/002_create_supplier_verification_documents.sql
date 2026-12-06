CREATE TABLE IF NOT EXISTS supplier_verifications (
  id SERIAL PRIMARY KEY,
  supplier_id INTEGER NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
  business_registration_no VARCHAR(100),
  water_source VARCHAR(100) NOT NULL,
  water_source_details TEXT,
  vehicle_details TEXT,
  evidence_path TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected')),
  reviewed_by INTEGER REFERENCES users(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);