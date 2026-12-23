-- Migration: Seed Syarat & Ketentuan + Workflow & Timeline untuk halaman Katalog Paket Publik
-- Created: 2026-12-18
-- Purpose: Mengisi public_page_config.packageTerms (kategori syarat) dan
--          public_page_config.workflows (template timeline) pada profil yang
--          dipakai aplikasi, sesuai skema di src/services/profile.ts.
-- Note: Isi butir/ langkah yang belum dikirim user (ditandai "+ N lainnya" di UI)
--       sengaja tidak ditambahkan agar tidak mengarang klausul kontrak.

BEGIN;

UPDATE public.profiles
SET public_page_config = COALESCE(public_page_config, '{}'::jsonb)
  || jsonb_build_object(
       'packageTerms', $terms$[
         {
           "id": "pt-payment",
           "title": "PAYMENT (PEMBAYARAN)",
           "items": [
             "Down Payment (DP) minimal 30%.",
             "Full payment (Pelunasan) H-7.",
             "Tanggal acara hanya akan di-lock setelah bukti transfer DP diverifikasi."
           ]
         },
         {
           "id": "pt-package-adjustment",
           "title": "PENYESUAIAN PAKET",
           "items": [
             "Paket hanya dapat di (UPGRADE) ke paket yang lebih tinggi dan tidak dapat di (DOWNGRADE) ke paket yang lebih rendah.",
             "Upgrade paket atau penambahan (add-on ) dapat dilakukan kapan saja sebelum hari H.",
             "Untuk event/acara diluar Banten dan Jabodetabek dikenakan charge 30% dari total paket yang di ambil dan belum termasuk trasnportasi dan akomodasi."
           ]
         },
         {
           "id": "pt-cancellation",
           "title": "CANCELATION PROCESS (PEMBATALAN DAN PERUBAHAN JADWAL)",
           "items": [
             "Permintaan penyesuaian jadwal (reschedule) wajib disampaikan minimal H-30 sebelum hari acara.",
             "Perubahan tanggal mengikuti pada ketersediaan jadwal tim/vendor pada tanggal yang baru.",
             "Pembatalan oleh pihak kedua (CLIENT) - Uang muka (down payment) yang sudah di bayarkan tidak dapat dikebalikan (non-refundable)."
           ]
         },
         {
           "id": "pt-execution",
           "title": "PELAKSANAAN PREWEDDING, WEDDING DAN SESI LAINNYA",
           "items": [
             "Harga paket tidak termasuk biaya makeup artist (MUA), kostum, tiket masuk, izin lokasi, sewa properti, maupun biaya tambahan lain yang tidak tercantum dalam paket.",
             "Apabila sesi dilakukan di luar lokasi yang telah disepakati atau membutuhkan izin khusus, per izinan dan seluruh biaya tambahan (jika ada) menjadi tanggung jawab Pihak Kedua (CLIENT).",
             "Jumlah konsep, outfit, dan lokasi yang tercantum dalam paket bersifat tetap. Penambahan konsep, outfit, atau lokasi hanya dapat dilakukan berdasarkan persetujuan Pihak Pertama (MASSA.PHOTO) dan dapat dikenakan biaya tambahan."
           ]
         },
         {
           "id": "pt-revision",
           "title": "REVISI",
           "items": [
             "Pihak Pertama (MASSA.PHOTO) hanya akan memberikan 1x revisi photo dan video kepada Pihak Kedua (CLIENT).",
             "Waktu yang diberikan untuk revisi adalah 7 Hari setelah Pihak Pertama (MASSA.PHOTO) mengirimkan file edit kepada Pihak Kedua (MASSA.PHOTO), jika lewat dari waktu tersebut maka Pihak Pertama tidak akan memproses pengerjaan revisi yang diajukan oleh Pihak Kedua (MASSA.PHOTO).",
             "Pihak Pertama (MASSA.PHOTO) hanya menerima revisi dari Pihak Kedua (CLEINT) berupa CROP PHOTO, DELETING SCENE, dan TRANSITION EFFECT. Pihak Pertama (MASSA.PHOTO) hanya merevisi warna sesuai dengan tone yang ada di portofolio Pihak Pertama (MASSA.PHOTO)."
           ]
         },
         {
           "id": "pt-album-revision",
           "title": "REVISI ALBUM",
           "items": [
             "Pihak Pertama (MASSA.PHOTO) hanya memberikan 1x revisi.",
             "Pihak Pertama (MASSA.PHOTO) hanya memproses revisi album dengan foto yang sudah terdapat di dalam folder edited photo.",
             "Revisi album hanya mencakup pergantian foto saja tidak bisa merubah design yang sudah di tetapkan pihak pertama (MASSA.PHOTO)."
           ]
         },
         {
           "id": "pt-data-management",
           "title": "DATA MANAGEMENT (PENGELOLAAN DATA)",
           "items": [
             "Pihak Pertama (MASSA.PHOTO) bertanggung jawab untuk menjaga keamanan dan keselamatan seluruh data foto dan video selama proses pengerjaan hingga file diserahkan kepada Pihak Kedua (CLIENT).",
             "Setelah Pihak Pertama (MASSA.PHOTO) menyerahkan tautan Google Drive dan memberikan akses kepada Pihak Kedua (CLIENT), maka tanggung jawab atas penyimpanan, pengunduhan, dan pencadangan file sepenuhnya menjadi tanggung jawab Pihak Kedua (CLIENT). Pihak Pertama (MASSA.PHOTO) tidak bertanggung jawab atas kehilangan atau kerusakan file yang terjadi setelah penyerahan dan pemberian akses tersebut.",
             "Pihak Pertama (MASSA.PHOTO) menyarankan Pihak Kedua (CLIENT) untuk menyimpan salinan data pada media penyimpanan pribadi, seperti HDD, SSD, atau media penyimpanan lainnya, guna menghindari risiko kehilangan data."
           ]
         },
         {
           "id": "pt-physical-output",
           "title": "PENGIRIMAN OUTPUT FISIK",
           "items": [
             "Pihak Pertama (MASSA.PHOTO) tidak bertanggung jawab untuk kondisi output setelah output diletakkan di ekspedisi. Segala bentuk kerusakan oleh pengiriman merupakan resiko dari pihak ekspedisi.",
             "Pihak Kedua (CLIENT) menanggung ongkos kirim pengiriman output yang ak"
           ]
         }
       ]$terms$::jsonb,
       'workflows', $workflows$[
         {
           "id": "wf-wedding",
           "title": "WEDDING WORKFLOW",
           "timeline": [
             "Final edit photo - 14 days",
             "Final edit video teaser - 14 days",
             "Final edit video highlight - 30 days"
           ]
         },
         {
           "id": "wf-prewedding",
           "title": "PREWEDDING WORKFLOW",
           "timeline": [
             "Final edit photo - 14 days",
             "Final edit video teaser - 14 days",
             "Printing canvas - 30 days after approval"
           ]
         },
         {
           "id": "wf-before-after",
           "title": "BEFORE & AFTER WEDDING",
           "timeline": [
             "Final edit photo - 14 days",
             "Final edit video teaser - 14 days",
             "All file JPG - 30 days"
           ]
         }
       ]$workflows$::jsonb
     )
WHERE id = '08b41918-3202-4f74-8da8-68060349b963'::uuid;

COMMIT;
