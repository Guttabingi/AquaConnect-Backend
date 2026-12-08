CREATE TABLE IF NOT EXISTS supplier_verifications (
    id SERIAL PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
    business_registration_no VARCHAR(100),
    nafdac_registration_no VARCHAR(100),
    water_source VARCHAR(100) NOT NULL,
    water_source_details TEXT,
    vehicle_details TEXT,
    evidence_path TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES users(id),
    review_notes TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

-- Only one pending submission per supplier, even if two requests arrive together
CREATE UNIQUE INDEX IF NOT EXISTS one_pending_verification_per_supplier
    ON supplier_verifications (supplier_id)
    WHERE status = 'pending';CREATE TABLE IF NOT EXISTS supplier_verifications (
    id SERIAL PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES supplier_profiles(id) ON DELETE CASCADE,
    business_registration_no VARCHAR(100),
    nafdac_registration_no VARCHAR(100),
    water_source VARCHAR(100) NOT NULL,
    water_source_details TEXT,
    vehicle_details TEXT,
    evidence_path TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES users(id),
    review_notes TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

-- Only one pending submission per supplier, even if two requests arrive together
CREATE UNIQUE INDEX IF NOT EXISTS one_pending_verification_per_supplier
    ON supplier_verifications (supplier_id)
    WHERE status = 'pending';