INSERT INTO service_areas (name, city) VALUES ('Lekki Phase 1', 'Lagos')
ON CONFLICT (name, city) DO NOTHING;