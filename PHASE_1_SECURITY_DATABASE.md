# TAHAP 1 — SECURITY & DATABASE

> **Status:** Selesai di sisi source code & migrasi non-destruktif; ekspor baseline database live memerlukan akses langsung ke proyek Supabase (`supabase db pull` / `pg_dump`).  
> **Prinsip:** Tidak ada perubahan UI/UX, tidak ada penghapusan fitur, tidak ada `DROP TABLE` / penghapusan kolom, dan tidak ada migrasi `CREATE TABLE` yang dibuat berdasarkan asumsi.

---

## 1. Masalah yang Ditemukan

1. **Edge Functions — Autentikasi & Otorisasi Tidak Konsisten**
   - `gemini-chat` menerima request tanpa verifikasi pengguna/JWT, tanpa pembatasan laju (*rate limit*), tanpa batas panjang prompt, dan membocorkan raw `errorText` upstream serta menaruh API key di query string URL.
   - `dashboard-stats` dan `project-analytics` memakai non-null assertion `req.headers.get('Authorization')!`, serta `project-analytics` memakai `parseInt(timeframe)` tanpa validasi rentang.
   - `google-calendar-sync` melakukan `.ilike("email", ...)` tanpa escape karakter wildcard (`%`, `_`, `\`).
   - `admin-update-user-password` belum memvalidasi kecocokan email caller saat pengecekan role Admin.
   - `send-web-push` memiliki fallback diam-diam `SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY`, parsing JWT `atob`/`JSON.parse` tanpa `try/catch`, tanpa validasi skema `url` pada payload notifikasi, dan memakai `.catch()` pada query builder Supabase.
   - Duplikasi logika autentikasi & pengecekan role Admin di beberapa Edge Functions.
2. **Konfigurasi CORS Wildcard (`*`)**
   - Ketujuh Edge Functions berinteraksi lintas-origin (`gemini-chat`, `admin-users`, `admin-update-user-password`, `dashboard-stats`, `project-analytics`, `google-calendar-sync`, `send-web-push`) sebelumnya menetapkan `Access-Control-Allow-Origin: *`.
3. **RLS Terlalu Permisif pada 4 Tabel Katalog/Booking**
   - `package_catalog`, `package_order_flow`, `package_catalog_hero`, dan `package_catalog_booking` memakai policy `FOR ALL USING (true) WITH CHECK (true)`, sehingga pengguna anonim berpotensi menulis atau menghapus data.
4. **Pengambilan Data Sensitif pada Route Publik**
   - Di `SimplifiedDataContext.tsx`, route formulir publik (`/public-packages`, `/public-booking`) tetap memanggil `useLeadsQuery` (hingga 100 prospek dengan `.select('*')`) dan `useCardsQuery` (seluruh kolom kartu termasuk `balance` dan `expiry_date`).
   - Hasil audit `PublicPackages.tsx` dan `PublicBookingForm.tsx` menunjukkan `cards` hanya dipakai untuk menentukan `destinationCard` (tanpa menampilkan saldo atau tanggal kedaluwarsa), sementara `leads` hanya dipakai untuk pencocokan parameter `?lid`/`?leadId`/`?leadName` pada autofill dan konversi lead.
5. **Variabel Environment & Batas Secret**
   - `.env.example` mencantumkan `VITE_GEMINI_API_KEY=` dan `supabase/functions/gemini-chat/README.md` masih menyebut fallback API langsung di frontend.
6. **Sanitasi HTML Cetak & Filter Pencarian**
   - `InvoicePreviewModal.tsx` dan `PrintButton.tsx` menulis `title` dan `innerHTML` langsung ke `printWindow.document.write(...)` tanpa escape/sanitasi serta tanpa `printWindow.opener = null`.
   - `PrintButton.tsx` juga memiliki bug pra-ada `(window as any).__fitReady = true;` di dalam tag `<script>` HTML biasa.
   - `src/services/leads.ts` menyisipkan `filters.search` mentah ke `.or(...)` PostgREST tanpa menetralkan delimiter filter (`,`, `(`, `)`, `*`, `"`).
7. **Audit Struktur Database PostgreSQL (Kesenjangan Baseline Migrasi)**
   - Tidak ada `supabase` CLI di container ini dan tidak ada koneksi database live untuk menjalankan `pg_dump --schema-only`.
   - Dari **28** nama objek/tabel yang direferensikan source code (termasuk `dp-proofs` & `gallery-images`), hanya **6 tabel** yang memiliki `CREATE TABLE` di `supabase/migrations/`:
     - `bio_link_pages`
     - `google_calendar_feed_tokens`
     - `package_catalog`
     - `package_catalog_booking`
     - `package_catalog_hero`
     - `package_order_flow`
   - **20 tabel aplikasi** (+ 2 tabel relasi kalender di `google-calendar-feed/index.ts`) **belum memiliki `CREATE TABLE` di `supabase/migrations/`**:
     - `add_ons`, `calendar_events`, `cards`, `client_feedback`, `clients`, `galleries`, `leads`, `notifications`, `packages`, `pockets`, `profiles`, `project_add_ons`, `projects`, `promo_codes`, `push_subscriptions`, `suggestions`, `transactions`, `users`, `vendor_portfolios`, `vendor_profiles`
     - `project_team_assignments`, `team_members` (dirujuk dinamis oleh `google-calendar-feed/index.ts`)
   - **5 RPC database** yang dirujuk kode juga belum memiliki `CREATE FUNCTION` di repository:
     - `create_transaction_with_balance_update`
     - `get_active_other_login_push_endpoints`
     - `get_dashboard_stats`
     - `get_project_analytics`
     - `increment_card_balance`
   - **Storage bucket** yang direferensikan: `gallery-images` dan `dp-proofs` (perlu diverifikasi policy di proyek live).

---

## 2. Solusi yang Diterapkan

1. **Helper Bersama Edge Functions (`supabase/functions/_shared/`)**
   - `cors.ts`: Mengganti CORS wildcard dengan allowlist origin berbasis `ALLOWED_ORIGINS`, `SITE_URL`, `PUBLIC_SITE_URL`, serta origin pengembangan/native (`localhost`, `127.0.0.1`, `capacitor://localhost`, `ionic://localhost`, `https://localhost`). Menyertakan `Vary: Origin`, `X-Content-Type-Options: nosniff`, dan menolak origin tak terdaftar (`403`).
   - `auth.ts`: Helper terpusat `escapeLikePattern`, `requireAuthenticatedUser` (verifikasi `Bearer` token via `auth.getUser()`), dan `requireAdminUser` (fail-fast jika `SUPABASE_SERVICE_ROLE_KEY` tidak ada, cocokkan `id` + `email` serta fallback email case-insensitive yang di-escape, verifikasi `role === 'Admin'`).
2. **Penguatan Seluruh 8 Edge Functions**
   - `gemini-chat`: Wajib login (`requireAuthenticatedUser`), CORS allowlist, pembatasan laju 20 req/menit per user (in-memory), batas prompt 16.000 karakter, pengiriman API key via header `x-goog-api-key` (bukan query string), dan sanitasi pesan error upstream.
   - `admin-users` & `admin-update-user-password`: Memakai `_shared/cors.ts` dan `_shared/auth.ts` (`requireAdminUser`) serta `escapeLikePattern`.
   - `dashboard-stats` & `project-analytics`: Wajib `requireAuthenticatedUser`, CORS allowlist, pembatasan metode HTTP, validasi rentang integer `timeframe` (`1..3650`), dan pesan error generik.
   - `google-calendar-sync`: Memakai `requireAdminUser` (otomatis meng-escape pencarian email), CORS allowlist, dan pesan error generik.
   - `send-web-push`: Memakai `requireAdminUser` (**menghapus fallback diam-diam `service_role -> anon`**), membungkus decode JWT dengan `try/catch`, memvalidasi skema `url` (`/` relatif atau `http:`/`https:`), dan memperbaiki penanganan error pembersihan subscription kedaluwarsa.
   - `google-calendar-feed`: Mengganti `.select('*')` dengan daftar kolom eksplisit non-keuangan (`projects`, `calendar_events`, `project_team_assignments`, `team_members`) dan menambahkan header `X-Content-Type-Options: nosniff`.
3. **Migrasi Pengetatan RLS Non-Destruktif**
   - Menambahkan `supabase/migrations/20261219090000_harden_package_catalog_rls.sql` untuk 4 tabel (`package_catalog`, `package_order_flow`, `package_catalog_hero`, `package_catalog_booking`), mengikuti pola `bio_link_pages`:
     - `anon`: `REVOKE ALL` lalu `GRANT SELECT` saja (`package_catalog` dibatasi `is_published = true`).
     - `authenticated`: `SELECT` publik + `FOR ALL` khusus role `Admin` di `public.users`.
4. **Minimasi Data pada Route Publik**
   - Menambahkan `listPublicDestinationCards()` di `src/services/cards.ts` yang hanya mengambil `id, card_holder_name, bank_name, card_type, last_four_digits, color_gradient` (tanpa `balance` dan `expiry_date`).
   - Menambahkan cabang `publicData` pada `useCardsQuery` (`['publicCards']` vs `['cards']`) agar cache vendor tidak tercampur.
   - Mengubah `SimplifiedDataContext.tsx` sehingga `useLeadsQuery` hanya aktif pada `vendorOnly` (tidak lagi menarik 100 prospek di route publik) dan `useCardsQuery` memakai `publicData: true` pada route formulir publik.
5. **Pengamanan Environment Variables**
   - Menghapus `VITE_GEMINI_API_KEY=` dari `.env.example` dan mendokumentasikan daftar secret khusus server (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `ALLOWED_ORIGINS`) sebagai komentar.
   - Memperbarui `supabase/functions/gemini-chat/README.md` agar tidak menyarankan fallback API key di browser.
6. **Sanitasi Dokumen Cetak & Filter Pencarian**
   - Menambahkan `src/utils/html.ts` (`escapeHtml`, `sanitizePrintClone`) beserta unit test `src/utils/html.test.ts`.
   - Menerapkan `escapeHtml`, `sanitizePrintClone`, dan `printWindow.opener = null` pada `InvoicePreviewModal.tsx` dan `PrintButton.tsx` (sekalian memperbaiki cast TypeScript tidak valid di dalam `<script>` `PrintButton.tsx`).
   - Menambahkan `escapePostgrestOrTerm` di `src/services/leads.ts` beserta unit test `src/services/__tests__/leads.test.ts`.
   - Menambahkan unit test `src/services/__tests__/cards.test.ts` untuk memastikan kolom sensitif tidak diminta pada mode publik.

---

## 3. Daftar File yang Diubah / Ditambahkan

| Status | File | Alasan |
|---|---|---|
| Ditambahkan | `supabase/functions/_shared/cors.ts` | Helper CORS berbasis allowlist origin & respons JSON |
| Ditambahkan | `supabase/functions/_shared/auth.ts` | Helper verifikasi JWT & role Admin terpusat |
| Diubah | `supabase/functions/gemini-chat/index.ts` | Auth, CORS allowlist, rate limit, batas prompt, header API key, sanitasi error |
| Diubah | `supabase/functions/gemini-chat/README.md` | Menghapus panduan fallback API key browser |
| Diubah | `supabase/functions/admin-users/index.ts` | Memakai helper `_shared/cors.ts` & `_shared/auth.ts` |
| Diubah | `supabase/functions/admin-update-user-password/index.ts` | Memakai helper `_shared/cors.ts` & `_shared/auth.ts` (validasi kecocokan email) |
| Diubah | `supabase/functions/dashboard-stats/index.ts` | Guard header auth, CORS allowlist, sanitasi error |
| Diubah | `supabase/functions/project-analytics/index.ts` | Guard header auth, validasi `timeframe`, CORS allowlist, sanitasi error |
| Diubah | `supabase/functions/google-calendar-sync/index.ts` | Memakai `requireAdminUser` (escape email), CORS allowlist, sanitasi error |
| Diubah | `supabase/functions/send-web-push/index.ts` | Hapus fallback `service_role -> anon`, guard JWT parse, validasi URL push, perbaikan cleanup |
| Diubah | `supabase/functions/google-calendar-feed/index.ts` | Daftar kolom eksplisit non-keuangan & header `nosniff` |
| Ditambahkan | `supabase/migrations/20261219090000_harden_package_catalog_rls.sql` | Memperketat RLS 4 tabel katalog/booking (publik `SELECT`, Admin DML) |
| Diubah | `.env.example` | Menghapus `VITE_GEMINI_API_KEY` & mendokumentasikan secret server |
| Diubah | `src/services/cards.ts` | Menambahkan `listPublicDestinationCards()` tanpa `balance` & `expiry_date` |
| Diubah | `src/hooks/queries.ts` | Mendukung `publicData` pada `useCardsQuery` (`['publicCards']`) |
| Diubah | `src/contexts/SimplifiedDataContext.tsx` | Menghentikan bulk fetch `leads` pada route publik & meminimalkan kolom `cards` publik |
| Diubah | `src/services/leads.ts` | Menambahkan `escapePostgrestOrTerm` untuk filter `.or()` |
| Ditambahkan | `src/utils/html.ts` | Helper `escapeHtml` & `sanitizePrintClone` |
| Diubah | `src/features/finance/components/InvoicePreviewModal.tsx` | Sanitasi title/DOM cetak & `opener = null` |
| Diubah | `src/shared/ui/PrintButton.tsx` | Sanitasi title/DOM cetak, `opener = null`, & perbaikan JS inline `window.__fitReady` |
| Ditambahkan | `src/utils/html.test.ts` | Unit test sanitasi HTML & print clone |
| Ditambahkan | `src/services/__tests__/leads.test.ts` | Unit test escape filter PostgREST |
| Ditambahkan | `src/services/__tests__/cards.test.ts` | Unit test minimasi kolom `listPublicDestinationCards` |
| Ditambahkan | `PHASE_1_SECURITY_DATABASE.md` | Dokumentasi lengkap hasil & panduan baseline DB |

---

## 4. Hasil Pengujian Sebelum & Sesudah

| Pemeriksaan | Sebelum Tahap 1 | Sesudah Tahap 1 |
|---|---|---|
| `npm test -- --run` | `34/34` file, `168/168` lulus | **`37/37` file, `174/174` lulus** (dan 3/3 test baru lulus ulang setelah perbaikan akhir) |
| `lint_applet` (`eslint . --max-warnings 0`) | Lulus (`0 warnings`) | **Lulus (`0` error, `0` warnings)** |
| `compile_applet` (production build) | Berhasil | **Berhasil** |
| `npx tsc --noEmit` | `0` error di `src/`; `1` error pra-ada di `e2e.config.ts:16` | **`0` error di `src/`; `1` error pra-ada di `e2e.config.ts:16`** |

---

## 5. Risiko yang Masih Tersisa & Langkah Baseline DB Live

1. **Baseline Skema 22 Tabel Inti & 5 RPC Belum Dapat Dibuat Tanpa DB Live (Blocker Reproduksi dari Nol)**
   - Sesuai aturan wajib (*jangan membuat migrasi berdasarkan asumsi*), tidak ada `CREATE TABLE` atau `CREATE FUNCTION` spekulatif yang ditulis.
   - Jalankan perintah berikut dari mesin lokal dengan Supabase CLI terhubung ke proyek (`thyltojdjqcizmmrzqpq`):
     ```bash
     supabase login
     supabase link --project-ref thyltojdjqcizmmrzqpq
     supabase db dump --schema public -f supabase/migrations/00000000000000_baseline_public.sql
     ```
   - Setelah dump selesai, audit seluruh `CREATE POLICY`, foreign key, dan index dengan query berikut di SQL Editor:
     ```sql
     SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
     SELECT tablename, policyname, roles, cmd, qual, with_check FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
     ```
2. **Konfigurasi Secret Edge Functions Wajib Diisi Sebelum Deploy**
   - Pastikan `ALLOWED_ORIGINS` diisi di Supabase Edge Function Secrets dengan domain produksi/staging/preview yang sah agar CORS allowlist tidak memblokir client resmi.
   - Pastikan `SUPABASE_SERVICE_ROLE_KEY` aktif untuk `admin-users`, `admin-update-user-password`, `google-calendar-sync`, `google-calendar-feed`, dan `send-web-push`.
   - Deploy seluruh fungsi beserta `_shared/`: `supabase functions deploy`.
3. **Autofill `?lid` / `?leadId` pada Formulir Publik**
   - Setelah `useLeadsQuery` dihentikan di route publik demi mencegah kebocoran data 100 prospek ke pengunjung anonim, autofill otomatis berbasis `?lid` pada `PublicPackages`/`PublicBookingForm` tidak lagi membaca daftar global `leads`. Bila fitur autofill lead via link undangan tetap diperlukan, langkah aman berikutnya adalah menambahkan Edge Function/RPC publik bertoken khusus yang hanya mengembalikan 1 baris (nama & WA tersamar/sesuai token) tanpa membuka akses `SELECT` pada tabel `leads`.
4. **Dampak Potensial RLS Baru pada Admin `package_catalog*`**
   - Sebelum menerapkan `20261219090000_harden_package_catalog_rls.sql` ke produksi, pastikan seluruh admin yang mengelola Katalog Paket sudah masuk melalui Supabase Auth dengan baris `public.users` ber-`role = 'Admin'` dan `email` yang cocok.
5. **Temuan `localStorage` Auth Flag (`useAuth.ts`) & Audit `config.toml`**
   - `useAuth.ts` masih menyimpan `weddfin-isAuthenticated` dan `weddfin-currentUser` untuk hidrasi UI awal; otorisasi aktual tetap harus diverifikasi dari Supabase Auth + RLS server-side.
   - Pastikan pengaturan Auth produksi di Supabase Dashboard (konfirmasi email, panjang sandi minimal, `secure_password_change`) lebih ketat daripada default lokal di `supabase/config.toml`.
6. **Kerentanan Dependensi (`bun audit`)**
   - Paket tak terpakai dengan advisory (`xlsx@0.18.5`, `i18next@25.10.10`) sengaja belum dihapus di Tahap 1 karena pembersihan dependensi dijadwalkan di **Tahap 4 — Performance**.
7. **Error TypeScript Pra-Ada pada `e2e.config.ts:16`**
   - Dijadwalkan untuk diperbaiki di **Tahap 5 — Testing**.
