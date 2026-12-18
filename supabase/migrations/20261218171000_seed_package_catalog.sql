-- Seed: MASSA PHOTO package catalog entries (region: banten)
-- Created: 2026-12-18
-- Idempotent: re-running only inserts/updates the rows with these fixed IDs.
-- One entry per imported package. "Isi paket" is derived from the package's
-- photographers + physical items + digital items. "SOP kerja" uses the six
-- standard production steps (editable per entry from the admin form).

BEGIN;

INSERT INTO public.package_catalog (
    id, name, card_title, category, duration, price, description,
    card_images, package_contents, work_sop,
    region, sort_order, is_published, source_package_id
) VALUES
-- 1. Pre-Wedding Photography -----------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000201',
    'PRE-WEDDING PHOTO · HALF DAY',
    'Half Day Session',
    'Pre-Wedding Photography',
    'Max. 6 hours',
    2500000,
    'Sesi pre-wedding fotografi setengah hari dengan konsultasi konsep dan moodboard.',
    '[]'::jsonb,
    '["1 Photographer","1 Assist","2 Location","1 or 2 Looks (Outfit)","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 1, true, 'a5a55a00-0000-4000-8000-000000000101'
),
-- 2. Pre-Wedding Photography & Videography ---------------------------------
(
    'b6b66b00-0000-4000-8000-000000000202',
    'PRE-WEDDING PHOTO · VIDEO · HALF DAY',
    'Photo & Video Session',
    'Pre-Wedding Photography & Videography',
    'Max. 6 hours',
    3500000,
    'Sesi pre-wedding foto & video setengah hari dengan konsultasi konsep dan moodboard.',
    '[]'::jsonb,
    '["1 Photographer + 1 Videographer + 1 Assist","2 Location","1 or 2 Looks (Outfit)","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive","Klip 1-2 menit + teaser 30-60 detik"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 2, true, 'a5a55a00-0000-4000-8000-000000000102'
),
-- 3. Engagement Gold -------------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000203',
    'ENGAGEMENT · GOLD',
    'Engagement Gold',
    'Engagement',
    'Max. 5 hours',
    1500000,
    'Sesi engagement setengah hari dengan 1 fotografer dan hasil editing lengkap.',
    '[]'::jsonb,
    '["1 Photographer","1 Location","Unlimited shoot","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive","Durasi maks. 5 jam"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 3, true, 'a5a55a00-0000-4000-8000-000000000103'
),
-- 4. Engagement Platinum ---------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000204',
    'ENGAGEMENT · PLATINUM',
    'Engagement Platinum',
    'Engagement',
    'Max. 5 hours',
    2500000,
    'Sesi engagement dengan fotografer & videografer plus teaser sinematik.',
    '[]'::jsonb,
    '["1 Photographer + 1 Videographer","1 Location","Teaser 1 menit","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive","Durasi maks. 5 jam"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 4, true, 'a5a55a00-0000-4000-8000-000000000104'
),
-- 5. Wedding Silver --------------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000205',
    'WEDDING · SILVER',
    'Wedding Silver',
    'Wedding',
    'Max. 8 hours',
    3000000,
    'Paket dokumentasi akad & resepsi dengan 1 fotografer dan album kolase.',
    '[]'::jsonb,
    '["1 Photographer + 1 Assist","Album collage 10 lembar","Full akad & resepsi","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive","Durasi maks. 8 jam foto & video"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 5, true, 'a5a55a00-0000-4000-8000-000000000105'
),
-- 6. Wedding Standard ------------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000206',
    'WEDDING · STANDARD',
    'Wedding Standard',
    'Wedding',
    'Max. 8 hours',
    5500000,
    'Paket dokumentasi pernikahan dengan 2 fotografer & 1 videografer plus album kolase.',
    '[]'::jsonb,
    '["2 Photographer + 1 Videographer","Album collage 10 lembar","Full akad & resepsi","Klip 2-3 menit + teaser 1 menit","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 6, true, 'a5a55a00-0000-4000-8000-000000000106'
),
-- 7. Wedding Premium -------------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000207',
    'WEDDING · PREMIUM',
    'Wedding Premium',
    'Wedding',
    'Max. 8 hours',
    8000000,
    'Paket dokumentasi pernikahan premium lengkap dengan album, frame, dan video SDE.',
    '[]'::jsonb,
    '["2 Photographer + 2 Videographer","Album collage 15 lembar + Flashdisk 64GB","Frame foto 40x60 + Mini studio 8x6 m","Video akad 1 menit (SDE) + klip 2-5 menit","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 7, true, 'a5a55a00-0000-4000-8000-000000000107'
),
-- 8. Wedding Intimate Gold -------------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000208',
    'WEDDING INTIMATE · GOLD',
    'Intimate Gold',
    'Wedding Intimate',
    'Max. 5 hours',
    2500000,
    'Paket dokumentasi akad intimate dengan 1 fotografer dan album kolase.',
    '[]'::jsonb,
    '["1 Photographer","Album collage 10 lembar","Acara intimate akad & resepsi","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive","Durasi maks. 5 jam foto & video"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 8, true, 'a5a55a00-0000-4000-8000-000000000108'
),
-- 9. Wedding Intimate Silver -----------------------------------------------
(
    'b6b66b00-0000-4000-8000-000000000209',
    'WEDDING INTIMATE · SILVER',
    'Intimate Silver',
    'Wedding Intimate',
    'Max. 5 hours',
    3500000,
    'Paket dokumentasi akad intimate dengan fotografer & videografer plus teaser.',
    '[]'::jsonb,
    '["1 Photographer + 1 Videographer","Album collage 10 lembar","Acara intimate akad & resepsi","Teaser 2 menit","Concept consultation / moodboard","All edited selected & all RAW in JPEG via GDrive"]'::jsonb,
    '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
    'banten', 9, true, 'a5a55a00-0000-4000-8000-000000000109'
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    card_title = EXCLUDED.card_title,
    category = EXCLUDED.category,
    duration = EXCLUDED.duration,
    price = EXCLUDED.price,
    description = EXCLUDED.description,
    card_images = EXCLUDED.card_images,
    package_contents = EXCLUDED.package_contents,
    work_sop = EXCLUDED.work_sop,
    region = EXCLUDED.region,
    sort_order = EXCLUDED.sort_order,
    is_published = EXCLUDED.is_published,
    source_package_id = EXCLUDED.source_package_id;

COMMIT;

NOTIFY pgrst, 'reload schema';
