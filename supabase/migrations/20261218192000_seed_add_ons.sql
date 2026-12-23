-- Seed: Mock data add-on MASSA.PHOTO (region: banten)
-- Created: 2026-12-18
-- Idempotent: re-running hanya meng-upsert baris dengan ID tetap ini.
-- Dipakai halaman publik /katalog-paket untuk menampilkan daftar layanan tambahan.

BEGIN;

INSERT INTO public.add_ons (id, name, price, region) VALUES
    ('b270c7e0-7a6d-4e11-9000-000000000101', 'Extra hours (per jam)', 500000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000102', 'Photographer', 2000000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000103', 'Videographer', 2000000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000104', 'Album (20x60), 10 sheet', 1000000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000105', 'Album (30x60), 20 sheet', 1500000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000106', 'Printed canvas (40x60) per pcs', 270000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000107', 'Extra video duration (per menit)', 300000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000108', 'Extra 1x revision', 500000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000109', 'Mini studio', 1000000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000110', 'Barcode', 1300000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000111', 'Drone', 1500000, 'banten'),
    ('b270c7e0-7a6d-4e11-9000-000000000112', 'Same day edit', 1500000, 'banten')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    price = EXCLUDED.price,
    region = EXCLUDED.region;

COMMIT;

NOTIFY pgrst, 'reload schema';
