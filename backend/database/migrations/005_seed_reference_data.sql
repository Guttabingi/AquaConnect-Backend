INSERT INTO water_types (name, description) VALUES
    ('Treated water', 'Treated or purified water'),
    ('Borehole water', 'Water from a borehole'),
    ('Sachet water', 'Packaged sachet water'),
    ('Bottled water', 'Bottled drinking water')
ON CONFLICT (name) DO NOTHING;

INSERT INTO units (name, abbreviation, quantity_litres) VALUES
    ('1 litre', 'L', 1),
    ('20-litre jerrycan', '20L', 20),
    ('Sachet pack (20 sachets)', 'pack', 10),
    ('Tanker (10,000 litres)', 'tanker', 10000)
ON CONFLICT (name) DO NOTHING;

INSERT INTO service_areas (name, city) VALUES
    ('Ikeja', 'Lagos'),
    ('Lekki', 'Lagos'),
    ('Yaba', 'Lagos'),
    ('Surulere', 'Lagos'),
    ('Victoria Island', 'Lagos'),
    ('Ikorodu', 'Lagos')
ON CONFLICT (name, city) DO NOTHING;