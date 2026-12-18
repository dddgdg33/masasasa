-- Seed: Alur Pemesanan Masa Poto (halaman publik /katalog-paket)
-- Created: 2026-12-18
-- Idempotent: re-running hanya meng-upsert baris dengan ID tetap ini.
-- Konten global (berlaku untuk semua paket). Teks detail di bawah tiap langkah
-- ditampilkan selalu terbuka di halaman publik.

BEGIN;

INSERT INTO public.package_order_flow (
    id, step_order, title, description, detail_title, detail
) VALUES
-- 01. Pilih paket & bayar DP -----------------------------------------------
(
    'b7b77b00-0000-4000-8000-000000000301',
    1,
    'Pilih paket & bayar DP 50%.',
    'Tanggal pengambilan gambar akan kami kunci setelah pembayaran awal sebesar 50% diterima.',
    'Payment Flow',
    E'Tanggal pengambilan gambar akan kami kunci setelah pembayaran awal sebesar 50% diterima.\nPelunasan wajib diterima oleh pihak Masa Poto 3 hari sebelum tanggal pengambilan gambar.\nApabila pelunasan belum diterima hingga batas waktu tersebut, pihak Masa Poto berhak membatalkan sesi pengambilan gambar.\nUang muka yang telah dibayarkan bersifat non-refundable apabila terjadi pembatalan sepihak atau kegagalan pelunasan.\nJika terjadi perubahan tanggal pengambilan gambar di kemudian hari, kewajiban pelunasan tetap merujuk pada jadwal awal yang telah ditentukan.'
),
-- 02. Konsep & meeting -----------------------------------------------------
(
    'b7b77b00-0000-4000-8000-000000000302',
    2,
    'Konsep & meeting.',
    'Pengembangan ide dimulai setelah DP diterima. Diskusi dilakukan kolaboratif, daring maupun luring, sesuai kesepakatan.',
    'Concept & Meeting',
    'Proses pengembangan ide dan konsep akan dimulai setelah pembayaran awal sebesar 50% (DP) dari total nilai kerja sama diterima. Pembahasan konsep secara lebih detail dilakukan setelah pembayaran tersebut dikonfirmasi. Selanjutnya, proses diskusi dan pengembangan dilakukan secara kolaboratif untuk memastikan hasil sesuai kebutuhan. Sesi meeting dijadwalkan berdasarkan kesepakatan bersama, baik secara daring maupun luring.'
),
-- 03. Sesi pengambilan gambar ---------------------------------------------
(
    'b7b77b00-0000-4000-8000-000000000303',
    3,
    'Sesi pengambilan gambar.',
    'Pelunasan wajib diterima 3 hari sebelum tanggal sesi. Tanpa pelunasan, kami berhak membatalkan sesi.',
    '',
    ''
),
-- 04. Editing & produksi ---------------------------------------------------
(
    'b7b77b00-0000-4000-8000-000000000304',
    4,
    'Editing & produksi.',
    'Foto dan video selesai maksimal 2 minggu, album maksimal 1 bulan. Revisi video hanya satu kali untuk kesalahan minor.',
    'Proses Editing & Produksi',
    'Tahap produksi dan editing foto serta video maksimal 2 minggu. Jika ada permintaan khusus untuk musik dalam video, sampaikan pada kami menjelang sesi photoshoot. Untuk video berlaku 1 kali revisi untuk kesalahan minor dan tidak diperkenankan revisi mayor yang mengakibatkan editing ulang dari awal. Tahap produksi album maksimal 1 bulan.'
)
ON CONFLICT (id) DO UPDATE SET
    step_order = EXCLUDED.step_order,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    detail_title = EXCLUDED.detail_title,
    detail = EXCLUDED.detail;

COMMIT;

NOTIFY pgrst, 'reload schema';
