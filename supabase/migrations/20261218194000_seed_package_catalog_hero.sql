-- Seed: Hero awal halaman katalog paket (memakai gambar katalog yang sudah ada)
-- Created: 2026-12-18
-- Idempotent: re-running hanya meng-upsert baris dengan ID tetap ini.
-- Server dashboard dapat mengganti/menambah gambar ini kapan saja.

BEGIN;

INSERT INTO public.package_catalog_hero (id, image_url, sort_order) VALUES
    (
        'b8b88b00-0000-4000-8000-000000000401',
        'https://thyltojdjqcizmmrzqpq.supabase.co/storage/v1/object/public/gallery-images/package-catalog/2026/12/be09ebc4-9544-4875-bcae-a133c76789b1.jpeg',
        1
    ),
    (
        'b8b88b00-0000-4000-8000-000000000402',
        'https://thyltojdjqcizmmrzqpq.supabase.co/storage/v1/object/public/gallery-images/package-catalog/2026/12/c1e836cd-499d-4c6f-959b-a507722e5527.jpeg',
        2
    ),
    (
        'b8b88b00-0000-4000-8000-000000000403',
        'https://thyltojdjqcizmmrzqpq.supabase.co/storage/v1/object/public/gallery-images/package-catalog/2026/12/55371fd7-df8b-48d8-9c7a-2ffe7d7a1077.jpeg',
        3
    )
ON CONFLICT (id) DO UPDATE SET
    image_url = EXCLUDED.image_url,
    sort_order = EXCLUDED.sort_order;

COMMIT;

NOTIFY pgrst, 'reload schema';
