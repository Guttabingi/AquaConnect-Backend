ALTER TABLE supplier_verifications
    ADD COLUMN IF NOT EXISTS nafdac_registration_no VARCHAR(100);