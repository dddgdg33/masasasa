# Audit Arsitektur Komprehensif — MASSA.PHOTO

> **Status Dokumen:** Audit & Dokumentasi Awal (Read-Only)  
> **Cakupan:** Frontend Architecture, Database & Supabase, Data Flow & Business Logic, Performance, Security, Testing  
> **Catatan:** Tidak ada source code aplikasi yang diubah pada tahap ini. Seluruh temuan didasarkan langsung pada kondisi aktual repository setelah pass refactoring 1 & 2 (`REFACTORING.md`).

---

## Ringkasan Eksekutif

Aplikasi **MASSA.PHOTO** telah memiliki fondasi fungsional yang matang, hasil build produksi yang berhasil (`compile_applet`), bebas warning ESLint (`0 warnings`), serta 34 file unit/integration test Vitest yang seluruhnya lulus (`168/168`). Pass refactoring sebelumnya juga telah menghilangkan duplikasi formatter, helper file/clipboard, dan sebagian besar kode mati dari template lama.

Namun, audit arsitektur menyeluruh menemukan beberapa **risiko arsitektural dan keamanan yang signifikan** yang perlu diprioritaskan sebelum penambahan fitur skala besar:

1. **Keamanan & Akses Data (Critical):** Edge Function `gemini-chat` terbuka tanpa autentikasi maupun pembatasan laju; 4 tabel katalog/booking publik memiliki kebijakan RLS `USING (true) WITH CHECK (true)`; serta route publik masih mengaktifkan query `leads` dan `cards` secara tidak perlu melalui `SimplifiedDataContext`.
2. **Integritas Skema Database (Critical):** Direktori `supabase/migrations/` (23 file SQL) tidak memiliki migrasi `CREATE TABLE` dasar untuk tabel inti aplikasi (`users`, `clients`, `projects`, `transactions`, `leads`, `cards`, dll.), sehingga provisioning database baru tidak dapat direproduksi dari repository.
3. **Performa & Ukuran Bundle (High):** Chunk `vendor-others` membengkak hingga **2,0 MB**, CSS tergabung **457 KB** (9.259 baris dari 3 file CSS global), dan terdapat **15 dependensi tidak terpakai** di `package.json` (termasuk paket dengan kerentanan keamanan terkonfirmasi).
4. **Maintainability Frontend (High):** Masih ada banyak *God files* berukuran >1.000 baris, `447` penggunaan tipe `any` tanpa `strict: true`, 1 circular dependency pada laporan keuangan, inversi dependensi hook-ke-komponen, serta `161` pemanggilan dialog bawaan browser (`alert`/`confirm`/`prompt`).

---

## 1. Audit Struktur Arsitektur Aplikasi Saat Ini

### 1.1 Tech Stack & Build
- **Framework:** React SPA + Vite + TypeScript (`tsconfig.json` hanya mengaktifkan `noImplicitAny: true`, belum `strict: true` / `strictNullChecks`).
- **State & Data Fetching:** React Context (`SimplifiedDataContext.tsx`), TanStack React Query (`src/hooks/queries.ts`), dan `zustand` (terpasang, tetapi hanya dipakai internal di `src/store/useAppStore.ts` tanpa konsumen eksternal).
- **Backend / BaaS:** Supabase (PostgreSQL, Auth, Storage, Realtime, 7 Deno Edge Functions).
- **Styling:** 3 entry CSS global yang diimpor di `src/main.tsx` (`src/index.css` 2.745 baris, `app/index.css` 3.373 baris, `src/styles/print.css` 3.141 baris) = **9.259 baris CSS**.
- **Target Mobile / Hybrid:** `@capacitor/*` terpasang; `e2e.config.ts` ada di root namun rusak dan masih memakai placeholder.
- **Skala Codebase:** `90.471` baris di `src/` & `app/`, `279` file di `src/`, `23` migrasi SQL di `supabase/migrations/`, `7` Edge Functions di `supabase/functions/`.

### 1.2 Inventaris Struktur Layer Saat Ini
- **Entry & Shell:** `src/main.tsx`, `src/App.tsx` (meneruskan ~25–30 props dari `useAuth`, `useSimplifiedData`, dan `useAuxiliaryData` ke `PublicRoutes` dan `AuthenticatedRoutes`).
- **Data Layer:** `src/lib/supabaseClient.ts`, `src/hooks/queries.ts`, `src/contexts/SimplifiedDataContext.tsx`, dan `src/services/*` (mayoritas menggunakan `.select('*')` dengan **89 kemunculan**).
- **Feature Modules (`src/features/*`):** Domain bisnis mulai dipisahkan (clients, projects, finance, dll.), tetapi masih ada logika bisnis di dalam `src/pages/*` dan helper bersama yang masih ditempatkan di komponen UI.
- **UI Primitives Terpecah:** Komponen UI berada di dua lokasi paralel: `src/components/` (`modernize/`, `ui/`, `notifications/`) dan `src/shared/ui/`.
- **Database Migrations:** `supabase/migrations/` hanya memuat migrasi inkremental & tabel tambahan (`bio_link_pages`, `google_calendar_feed_tokens`, `package_catalog*`), sedangkan definisi tabel inti tidak tersedia di repository.
- **Edge Functions (`7` fungsi):** `dashboard-stats`, `admin-users`, `admin-update-user-password`, `gemini-chat`, `project-analytics`, `send-web-push`, `google-calendar-sync`.

### 1.3 Status Pengujian & Tooling Saat Ini
- **Unit/Integration Tests:** 34 file Vitest (`168/168` lulus) mencakup formatter, currency, routing, export, ledger klien, helper kalender, paket, pengaturan, dan sebagian mock service.
- **Static Checks:** `eslint . --max-warnings 0` lulus (`0 warnings`); `npx tsc --noEmit` menghasilkan `0` error di `src/` dan `1` error pra-ada di `e2e.config.ts:16`.
- **E2E Tests:** Hanya 2 file (`tests/web.e2e.ts` yang sebatas mengecek halaman utama terbuka tanpa HTTP >= 400, dan `tests/mobile.e2e.ts`). Konfigurasi `e2e.config.ts:16` gagal kompilasi TypeScript (`TS2739`) dan masih menggunakan `bundleId: 'com.android.settings'`.
- **Lighthouse / Core Web Vitals:** Belum dijalankan dalam container audit headless ini (tidak ada Lighthouse CI/budget otomatis di repo). Evaluasi performa pada laporan ini berbasis ukuran artefak build aktual (`dist/assets/*`) dan analisis kode statis.

---

## 2. Daftar Masalah Berdasarkan Tingkat Keparahan

### CRITICAL

| ID | Area | Temuan | Bukti Source Code | Dampak |
|---|---|---|---|---|
| C-01 | Security | **Edge Function `gemini-chat` tanpa autentikasi & batas laju** — menerima request dari siapa pun, tidak memverifikasi JWT/user, CORS `*`, tanpa batas ukuran prompt, dan mengembalikan raw `errorText` upstream. | `supabase/functions/gemini-chat/index.ts:6-10, 12-77, 54` | Penyalahgunaan kuota/biaya `GEMINI_API_KEY` dan kebocoran detail error layanan upstream. |
| C-02 | Security / DB | **RLS terlalu permisif pada 4 tabel katalog & alur booking** — policy `Allow all` memakai `USING (true) WITH CHECK (true)`. Berbeda jauh dari `bio_link_pages` yang sudah membatasi tulis hanya untuk Admin. | `supabase/migrations/20261218170000_create_package_catalog.sql:61-63`, `...190000_create_package_order_flow.sql:45-47`, `...193000_create_package_catalog_hero.sql:39-41`, `...200000_create_package_catalog_booking.sql:44-46` | Pengguna anonim berpotensi memodifikasi atau menghapus data katalog, hero, dan konfigurasi booking. |
| C-03 | Security / Data Flow | **Pengambilan data sensitif pada route publik** — ketika `isPublicFormData` aktif, `useLeadsQuery` dan `useCardsQuery` tetap diaktifkan dan keduanya memakai `.select('*')`. | `src/contexts/SimplifiedDataContext.tsx:121-137`, `src/services/leads.ts:9`, `src/services/cards.ts:30` | Jika RLS `leads`/`cards` tidak ketat di environment produksi, data pribadi prospek dan metadata kartu/rekening ikut terekspos ke pengunjung anonim. |
| C-04 | Database | **Migrasi skema inti tidak ada di repository** — tidak ditemukan `CREATE TABLE` untuk tabel inti (`users`, `profiles`, `clients`, `projects`, `transactions`, `leads`, `cards`, `pockets`, `packages`, `add_ons`, `calendar_events`, `client_feedback`, `galleries`, `notifications`, `promo_codes`, `project_add_ons`). | `supabase/migrations/` (23 file SQL inkremental saja) | Database baru (staging, disaster recovery, onboarding developer) tidak dapat dibangun ulang secara deterministik dari repository. |

### HIGH

| ID | Area | Temuan | Bukti Source Code | Dampak |
|---|---|---|---|---|
| H-01 | Performance | **Bundle `vendor-others` membengkak hingga `2,0 MB`** — `exceljs` dan `jspdf` tidak dipecah ke chunk asinkron tersendiri di `manualChunks`, sehingga masuk ke chunk umum bersama dependensi lain. | `dist/assets/vendor-others-Wy7yVqlY.js` (2,0 MB), `vite.config.ts:62-78` | Beban unduh awal/parse JavaScript sangat besar dan memperburuk waktu muat aplikasi. |
| H-02 | Performance / Security | **15 dependensi tidak terpakai di `package.json`** — termasuk `@mui/material`, `@mui/icons-material`, `@emotion/*`, `@tabler/icons-react`, `lodash`, `xlsx`, `html2pdf.js`, `i18next`, `react-i18next`, `react-router`, `simplebar-react`, `stylis-plugin-rtl`, `react-helmet`. | Pemindaian impor di `src/` & `app/` (0 referensi) + `bun audit` | Memperlambat instalasi/build dan mempertahankan paket rentan (`xlsx@0.18.5`, `i18next@25.10.10`). |
| H-03 | Security | **Wildcard CORS (`Access-Control-Allow-Origin: *`) di semua 7 Edge Functions**, termasuk endpoint admin (`admin-users`, `admin-update-user-password`). | `supabase/functions/admin-users/index.ts:5`, `gemini-chat/index.ts:7`, dan 5 fungsi lainnya | Memperluas permukaan serangan lintas-origin terhadap fungsi sensitif. |
| H-04 | Security | **Fallback diam-diam `service_role` ke `anon` key** pada `send-web-push`. | `supabase/functions/send-web-push/index.ts:36-37` | Jika secret `SUPABASE_SERVICE_ROLE_KEY` hilang, fungsi tetap berjalan dengan hak salah alih-alih gagal cepat (*fail-fast*). |
| H-05 | Security | **Variabel `VITE_GEMINI_API_KEY` tercantum di `.env.example`** meski tidak dipakai di `src/`. | `.env.example:1`, `supabase/functions/gemini-chat/README.md:17` | Berisiko membuat API key Gemini ikut masuk ke bundle publik browser jika diisi di environment build. |
| H-06 | Security | **Injeksi HTML/Judul tanpa sanitasi pada jendela cetak** via `printWindow.document.write(...)` yang menginterpolasi `${invoiceTitle}` dan `${el.innerHTML}`. | `src/features/finance/components/InvoicePreviewModal.tsx:112`, `src/shared/ui/PrintButton.tsx:707` | Risiko eksekusi skrip di jendela cetak jika judul atau konten berasal dari input pengguna yang tidak tersanitasi. |
| H-07 | Security / Auth | **Status autentikasi & role disimpan di `localStorage`** (`weddfin-isAuthenticated`, `weddfin-currentUser`) dan divalidasi ulang secara asinkron. | `src/hooks/useAuth.ts:25-41, 83-95, 148-155` | Berpotensi menimbulkan kilatan UI (*flash*) atau tampilan akses sementara bila `localStorage` usang atau dimodifikasi di sisi klien (meski otorisasi sesungguhnya tetap bergantung pada server/RLS). |
| H-08 | Data Integrity | **Pemotongan data diam-diam (`DEFAULT_LIMIT = 100`)** pada query global `clients`, `projects`, `transactions`, dan `leads`. | `src/hooks/queries.ts:20` | Saat bisnis melampaui 100 entri, kalkulasi dashboard, KPI, dan laporan keuangan berbasis konteks global menjadi tidak akurat tanpa peringatan ke pengguna. |
| H-09 | Database / Consistency | **Mutasi multi-langkah non-transaksional & fallback non-atomik**: `safeDeleteCard` melakukan 3 operasi berurutan di klien; `transactions.ts` melakukan fallback ke `insert` + `updateCardBalance` jika RPC tidak ditemukan (`PGRST202`). | `src/services/cards.ts:90-100`, `src/services/transactions.ts:60-99` | Risiko *partial write* dan ketidaksinkronan saldo kartu/kantong saat terjadi error jaringan atau kondisi balap (*race condition*). |
| H-10 | Frontend | **Banyak *God files* (>1.000 baris)** dengan tanggung jawab ganda (UI, orkestrasi form, cetak, query, kalkulasi). | Lihat Bagian 3 | Sulit dipelihara, memicu konflik merge, sulit diuji unit, dan memperbesar ukuran chunk per halaman. |
| H-11 | Type Safety | **447 penggunaan `any` dan `strict: true` belum aktif**. | `tsconfig.json:29`; `src/services/projects.ts` (35), `useProjectForm.ts` (30), `PackageModal.tsx` (28), `useProjectEditMode.ts` (22), `SettingsPage.tsx` (20) | Kesalahan nullability dan kontrak data tidak tertangkap pada waktu kompilasi. |
| H-12 | Architecture | **Prop-drilling masif di `App.tsx` & coupling `SimplifiedDataContext`** yang mengekspose 11 dataset + setter ala `useState` (`makeCacheSetter`) dalam satu Provider. | `src/App.tsx`, `src/contexts/SimplifiedDataContext.tsx` | Setiap perubahan pada satu domain (mis. notifikasi/feedback) memicu re-render pada seluruh konsumen `useSimplifiedData()`. |
| H-13 | Testing | **`e2e.config.ts` rusak & masih berisi placeholder** (`com.android.settings`), menggagalkan `tsc --noEmit` (`TS2739`). | `e2e.config.ts:16`, `tests/web.e2e.ts` | Tidak ada jaring pengaman regresi E2E otomatis untuk alur bisnis utama (login, booking, transaksi, invoice). |

### MEDIUM

| ID | Area | Temuan | Bukti Source Code | Dampak |
|---|---|---|---|---|
| M-01 | Security | **Interpolasi string mentah pada filter `.or()` PostgREST** — `filters.search` tidak di-escape dari koma, tanda kurung, atau karakter khusus filter. | `src/services/leads.ts:36-38` | Error query atau manipulasi logika filter pencarian saat input mengandung karakter delimiter PostgREST. |
| M-02 | Dependencies | **6 advisory keamanan pada `bun audit`** (3 high, 3 moderate): `xlsx@0.18.5` (unused), `exceljs > unzipper@0.10.14`, `i18next@25.10.10` (unused), `glob@7.2.3`/`15.0.8`, `uuid@7.0.3`. | Output `bun audit` | Paparan kerentanan rantai pasok (terutama pemrosesan arsip/Excel dan prototype pollution dari paket tak terpakai). |
| M-03 | Architecture | **1 circular dependency** & **inversi layer hook-ke-komponen** pada fitur keuangan. | `ClientProfitabilityReport.tsx:7` ↔ `FinanceReportsTab.tsx:5`; `useFinanceCalculations.ts:12` mengimpor dari `../components/FinanceReportsTab` | Menyulitkan pemisahan modul, berpotensi menimbulkan urutan inisialisasi tak terduga saat bundling. |
| M-04 | Database | **Over-fetching `.select('*')` sebanyak 89 kali** di `src/services/`. | `src/services/*.ts` (`packages.ts`, `clients.ts`, `leads.ts`, `cards.ts`, `packageCatalog.ts`, `clientFeedback.ts`, dll.) | Payload jaringan lebih besar, pemakaian memori meningkat, dan risiko kolom sensitif ikut terkirim. |
| M-05 | Database / Perf | **Channel Realtime global tanpa filter tenant/pengguna** (14 tabel pada 1 channel `global-realtime-channel`) serta publikasi tabel lama/tak terpakai (`contracts`, `inventory_items`, `project_team_assignments`, `team_members`, `team_payment_records`, `team_project_payments`, `wedding_day_checklists`). | `src/contexts/SimplifiedDataContext.tsx:212-348`, `supabase/migrations/20261006101500_enable_app_realtime_tables.sql` | Beban event realtime berlebih dan invalidasi cache yang tidak relevan antar pengguna. |
| M-06 | UX / Platform | **`161` pemanggilan `alert`/`confirm`/`prompt` & `9` `window.open`**. | Tersebar di seluruh halaman/komponen | Memblokir main thread, pengalaman pengguna tidak konsisten, dan sering gagal di iframe preview maupun Capacitor WebView. |
| M-07 | Performance | **CSS bundle besar (`457 KB`) dari 3 entry global paralel** (`src/index.css`, `app/index.css`, `src/styles/print.css` = 9.259 baris). | `src/main.tsx:9-11`, `dist/assets/index-DQK7E1C0.css` | Biaya unduh & kalkulasi style tinggi, serta risiko konflik selector antara `src/index.css` dan `app/index.css`. |
| M-08 | Build Config | **Konfigurasi `vite.config.ts` usang/kurang optimal**: `chunkSizeWarningLimit: 1200`, `drop: ['console', 'debugger']` ikut menghapus `console.error`/`console.warn`, aturan chunk `html2pdf.js`/`xlsx`/`pdfjs-dist` masih ada, pengecekan `/types.ts` & `/constants.tsx` sudah usang, dan `env` di baris 7 tidak terpakai. | `vite.config.ts:7, 51, 59, 69, 74-75, 80` | Menyembunyikan warning ukuran chunk dan menghapus log error penting di produksi. |
| M-09 | Backend Perf | **`findAuthUser` melakukan full scan linear hingga 100 × 1.000 user** melalui `auth.admin.listUsers` jika ID dan email tidak cocok langsung. | `supabase/functions/admin-users/index.ts:62-74` | Tidak skalabel dan berpotensi timeout saat jumlah pengguna bertambah. |
| M-10 | Config / Auth | **Kebijakan Auth lokal longgar** di `supabase/config.toml`: `enable_confirmations = false`, `minimum_password_length = 6`, `secure_password_change = false`, `enable_signup = true`. | `supabase/config.toml:177, 183, 222, 227, 229` | Perlu diverifikasi apakah kebijakan produksi di Supabase Dashboard sudah jauh lebih ketat daripada default repo. |
| M-11 | Testing | **Celah cakupan unit test pada logika kritis**: belum ada test langsung untuk `useFinanceCalculations`, `useAuth`, `useProjectOperations`, `transactions.ts` (RPC + fallback), `leads.ts`, `InvoicePreviewModal`, `CalendarView`, `LeadsPage`, `ClientKPI`, dan Edge Functions. | Inventaris 34 file test Vitest | Perubahan pada kalkulasi finansial atau auth berisiko menimbulkan regresi diam-diam. |

### LOW

| ID | Area | Temuan | Bukti Source Code | Dampak |
|---|---|---|---|---|
| L-01 | Architecture | **Dualisme lokasi komponen UI**: `src/components/` (`modernize/`, `ui/`, `notifications/`) vs `src/shared/ui/`. | Struktur direktori `src/` | Membingungkan developer saat menentukan lokasi komponen baru. |
| L-02 | State Mgmt | **`zustand` terpasang namun tidak memiliki konsumen eksternal** di luar `src/store/useAppStore.ts`. | Pemindaian impor di `src/` | Menambah kompleksitas arsitektur state tanpa manfaat nyata. |
| L-03 | Config | **`"sideEffects": false` global di `package.json`** padahal aplikasi mengimpor CSS dan `src/init.ts` yang memiliki efek samping. | `package.json` | Berisiko *tree-shaking* agresif menghapus modul berefek samping di bundler tertentu. |
| L-04 | DX / Config | **Fallback demo pada `supabaseClient.ts`** (`https://demo-applet.supabase.co` & placeholder anon key) serta decoding JWT via `atob` untuk menebak project ref. | `src/lib/supabaseClient.ts:55-61` | Mencegah crash saat env kosong, tetapi bisa menutupi salah konfigurasi deployment. |
| L-05 | Data Quality | **Deduplikasi transaksi di sisi klien** (`seen = new Set<string>()`) dalam `useFinanceCalculations`. | `src/features/finance/hooks/useFinanceCalculations.ts:61-71` | Mengindikasikan sumber data/cache upstream berpotensi menghasilkan duplikasi ID transaksi. |

---

## 3. Identifikasi File Terlalu Besar (*God Files*)

| File | Jumlah Baris | Ukuran Chunk / Catatan | Tanggung Jawab Ganda & Coupling |
|---|---:|---|---|
| `app/index.css` | 3.373 | Masuk ke `index-*.css` (457 KB) | Style aplikasi paralel dengan `src/index.css` |
| `src/styles/print.css` | 3.141 | Masuk ke `index-*.css` (457 KB) | Style cetak dimuat global pada kunjungan pertama (tidak *on-demand*) |
| `src/index.css` | 2.745 | Masuk ke `index-*.css` (457 KB) | Base Tailwind, tema, utility, dan override komponen |
| `CalendarView.tsx` | 2.694 | `CalendarView-*.js` (154 KB) | Grid kalender, filter, form event, sync, dan modal dalam satu file (9 `any`) |
| `LeadsPage.tsx` | 2.609 | `LeadsPage-*.js` (151 KB) | CRUD prospek, Kanban/list, QR code (`innerHTML = ''`), WA share, filter, modal (fan-out 19, 10 `any`) |
| `ClientKPI.tsx` | 2.452 | `ClientKPI-*.js` (140 KB) | Agregasi KPI, visualisasi chart, filter periode, dan tampilan tabel |
| `PublicPackages.tsx` | 1.833 | — | Katalog publik, hero, modal paket, kalkulasi harga, dan alur order (fan-out 18) |
| `Packages.tsx` | 1.731 | `Packages-*.js` (179 KB) | Manajemen paket admin, add-on, region pricing, dan share (fan-out 18, 16 `any`) |
| `PublicBookingForm.tsx` | 1.551 | — | Form pemesanan publik multi-langkah, validasi, upload bukti bayar, ringkasan |
| `ClientDetailModal.tsx` | 1.486 | Masuk ke `ClientsPage-*.js` (379 KB) | Profil klien, proyek, transaksi/ledger, komunikasi, cetak kwitansi |
| `SettingsPage.tsx` | 1.427 | `SettingsPage-*.js` (178 KB) | Profil bisnis, user management, template, status, integrasi (20 `any`) |
| `GalleryUpload.tsx` | 1.408 | — | Upload multi-file, manajemen galeri, preview, dan metadata |
| `ClientPortal.tsx` | 1.340 | — | Portal klien, galeri, invoice, feedback, progres proyek (fan-out 20) |
| `VendorProfilePage.tsx` | 1.257 | — | Halaman profil publik vendor, portofolio, kontak, dan navigasi paket |
| `ProjectDetailModal.tsx` | 1.193 | Masuk ke `ProjectsPage-*.js` (223 KB) | Detail proyek, progres, add-on, pembayaran, jadwal |
| `ClientsPage.tsx` | 1.093 | `ClientsPage-*.js` (379 KB) | Orkestrasi daftar klien, filter, impor/ekspor, modal (fan-out tertinggi: **29**) |
| `BookingPage.tsx` | 1.042 | — | Orkestrasi booking internal/admin, konversi ke klien/proyek |
| `ClientForm.tsx` | 1.019 | — | Form kompleks klien + proyek + pembayaran awal |
| `useClientFormHandler.ts` | 976 | — | Validasi, mapping, upload, dan orkestrasi simpan multi-tabel (18 `any`) |
| `DashboardPage.tsx` | 952 | — | KPI utama, chart arus kas, widget tugas/jadwal, aksi cepat |
| `src/types/index.ts` | 822 | Fan-in tertinggi (**182**) | Satu barrel tipe monolitik yang menyentuh hampir seluruh modul |

**Titik Coupling Utama:**
- **Fan-out tertinggi (paling banyak bergantung keluar):** `ClientsPage.tsx` (29), `ProjectsPage.tsx` (23), `ClientPortal.tsx` (20), `FinancePage.tsx` (20), `LeadsPage.tsx` (19), `PublicPackages.tsx` (18), `Packages.tsx` (18), `App.tsx` (16), `queries.ts` (16), `SimplifiedDataContext.tsx` (16).
- **Fan-in tertinggi (paling banyak diimpor modul lain):** `src/types/index.ts` (182), `src/constants/index.tsx` (80), `src/utils/currency.ts` (47), `src/shared/ui/Modal.tsx` (43), `src/lib/supabaseClient.ts` (39).

---

## 4. Identifikasi Duplikasi Kode & Business Logic

### 4.1 Sudah Dikonsolidasi pada Refactoring Sebelumnya (`REFACTORING.md`)
- Formatter tanggal/angka (`src/utils/formatters.ts`), cache `Intl.NumberFormat` (`src/utils/currency.ts`), download blob (`src/utils/file.ts`), clipboard (`src/utils/clipboard.ts`), Excel export (`src/utils/excelExport.ts`), dan `lazyWithRetry.ts`.
- Komponen pengaturan (`ProjectStatusManager.tsx`, `ChatTemplateSettings.tsx` termasuk `WhatsAppPreviewBubble`).
- Helper domain (`clientLedger.ts`, `calendarHelpers.ts`, `leadConfig.tsx`).

### 4.2 Duplikasi & Ketidakkonsistenan yang Masih Tersisa
1. **Pola Query `.select('*')` Berulang (89 lokasi):** Hampir setiap service menulis pola fetch + mapping manual serupa alih-alih mendefinisikan konstanta kolom eksplisit per tabel (mis. `CLIENT_COLUMNS`, `LEAD_COLUMNS`).
2. **Mekanisme Cetak HTML (`printWindow.document.write`):** Logika pembuatan dokumen cetak terduplikasi di `InvoicePreviewModal.tsx:112` dan `PrintButton.tsx:707`, keduanya tanpa helper sanitasi/escape terpusat.
3. **Konstanta & Helper Biaya Produksi Salah Tempat:** `PRODUCTION_COST_CATEGORIES` dan `isProductionCostCategory` didefinisikan di komponen UI `FinanceReportsTab.tsx`, lalu diimpor oleh `ClientProfitabilityReport.tsx` (menciptakan circular dependency) dan oleh `useFinanceCalculations.ts` (inversi layer).
4. **Dualisme Stylesheet Global:** `src/index.css` (2.745 baris) dan `app/index.css` (3.373 baris) sama-sama diimpor dari `src/main.tsx`, menciptakan potensi duplikasi token, keyframe, dan override CSS yang sulit dilacak.
5. **Dualisme Folder UI Primitives:** `src/components/ui/` dan `src/shared/ui/` sama-sama menampung komponen reusable tanpa batas tanggung jawab yang tegas.
6. **Pola Dialog Konfirmasi / Notifikasi:** `161` panggilan `alert`/`confirm`/`prompt` tersebar tanpa abstraksi dialog/toast yang konsisten (meski aplikasi sudah memiliki sistem notifikasi/modal).
7. **Pola Deduplikasi Transaksi:** `useFinanceCalculations.ts:61-71` melakukan deduplikasi `id` secara defensif di memori; perlu diverifikasi agar menjadi satu utility/normalizer di batas cache bila memang diperlukan.

---

## 5. Diagram Arsitektur

### 5.1 Arsitektur Frontend Saat Ini

```mermaid
flowchart TB
    Main["src/main.tsx<br/>(Import 3 CSS global: 9.259 baris)"] --> App["src/App.tsx<br/>(Mega-Shell: ~25-30 props)"]
    App --> Auth["useAuth<br/>(localStorage + Supabase Auth)"]
    App --> DataCtx["SimplifiedDataContext<br/>(11 dataset + Realtime 14 tabel)"]
    App --> Aux["useAuxiliaryData"]

    App --> Pub["PublicRoutes<br/>(PublicPackages, Booking, Portal, Receipt)"]
    App --> Priv["AuthenticatedRoutes<br/>(Dashboard, Clients, Projects, Finance, Leads, Calendar, Settings)"]

    DataCtx --> RQ["TanStack React Query<br/>src/hooks/queries.ts (DEFAULT_LIMIT = 100)"]
    RQ --> Svc["src/services/*<br/>(89x .select('*'), mutasi sebagian non-atomik)"]
    Svc --> SupaClient["src/lib/supabaseClient.ts<br/>(fallback demo URL jika env kosong)"]

    Priv --> Shared["src/shared/ui + src/components<br/>(dualisme lokasi UI primitives)"]
    Priv --> Features["src/features/*<br/>(masih ada circular dep Finance)"]
    Priv --> Types["src/types/index.ts (822 baris, fan-in 182)"]
```

### 5.2 Arsitektur Database & Supabase Saat Ini

```mermaid
flowchart TB
    Client["Browser / Capacitor App"] --> AuthAPI["Supabase Auth<br/>(config.toml lokal: confirm=false, min_pw=6)"]
    Client --> PostgREST["PostgREST Data API<br/>(max_rows=1000)"]
    Client --> Realtime["Supabase Realtime<br/>(global-realtime-channel: 14 tabel)"]
    Client --> Storage["Supabase Storage<br/>(limit 50MiB)"]
    Client --> Edge["Edge Functions (CORS * di semua 7 fungsi)"]

    subgraph PG["PostgreSQL (Skema Inti Tidak Ada di Migrasi Repo)"]
        Core["Tabel Inti (tanpa CREATE TABLE di repo):<br/>users, profiles, clients, projects, transactions,<br/>leads, cards, pockets, packages, add_ons, dll."]
        Pkg["Tabel Katalog/Booking (RLS: USING true):<br/>package_catalog, package_order_flow,<br/>package_catalog_hero, package_catalog_booking"]
        Bio["bio_link_pages<br/>(RLS: SELECT publik published, WRITE Admin)"]
        Legacy["Tabel Lama di Publikasi Realtime:<br/>contracts, inventory_items, team_members, dll."]
    end

    PostgREST --> Core
    PostgREST --> Pkg
    PostgREST --> Bio
    Realtime --> Core
    Realtime --> Legacy

    subgraph EF["7 Edge Functions"]
        EF1["gemini-chat (TANPA AUTH, raw errorText)"]
        EF2["admin-users / admin-update-user-password<br/>(Auth Admin, full scan listUsers fallback)"]
        EF3["send-web-push<br/>(fallback service_role -> anon key)"]
        EF4["dashboard-stats / project-analytics / google-calendar-sync"]
    end

    Edge --> EF
```

---

## 6. Diagram Alur Data Antarfitur

```mermaid
sequenceDiagram
    actor User as Pengguna / Pengunjung Publik
    participant UI as Halaman / Fitur (e.g. Clients, Finance, PublicPackages)
    participant Ctx as SimplifiedDataContext
    participant RQ as React Query (queries.ts)
    participant Svc as Service Layer (src/services/*)
    participant DB as Supabase PostgreSQL / RPC
    participant RT as Realtime (14 tabel)
    participant EF as Edge Functions

    User->>UI: Buka halaman (publik / terautentikasi)
    UI->>Ctx: Konsumsi useSimplifiedData()
    Note over Ctx,RQ: BUG C-03: Route publik tetap memicu<br/>useLeadsQuery & useCardsQuery (.select('*'))
    Ctx->>RQ: Trigger query (DEFAULT_LIMIT = 100)
    RQ->>Svc: listClients / listProjects / listTransactions / listLeads / listCards
    Svc->>DB: SELECT * LIMIT 100
    DB-->>Svc: Data (terpotong jika > 100 baris)
    Svc-->>Ctx: Simpan di cache React Query

    User->>UI: Tambah transaksi / hapus kartu
    UI->>Svc: createTransaction / safeDeleteCard
    alt RPC tersedia
        Svc->>DB: RPC create_transaction_with_balance_update
    else RPC hilang (PGRST202)
        Svc->>DB: insert transaksi + updateCardBalance terpisah (non-atomik)
    end
    DB-->>RT: Broadcast event perubahan tabel (tanpa filter tenant)
    RT-->>Ctx: Invalidate query cache terkait
    Ctx-->>UI: Re-render seluruh konsumen useSimplifiedData()

    User->>UI: Aksi AI / Push / Admin User
    UI->>EF: POST (CORS *)
    Note over EF: gemini-chat tanpa verifikasi JWT/rate limit
    EF-->>UI: JSON response
```

---

## 7. Rekomendasi Struktur Folder Ideal

Rekomendasi berikut bersifat **inkremental** agar tetap kompatibel dengan alias TypeScript/Vite yang ada dan menghindari over-abstraction:

```text
src/
├── app/                     # App shell, providers terpisah (AuthProvider, QueryProvider, DomainProviders)
│   ├── routes/              # PublicRoutes & AuthenticatedRoutes (lazy-loaded per domain)
│   └── styles/              # Satu entry Tailwind utama (konsolidasi src/index.css + app/index.css)
│                            # print.css dimuat lazy hanya saat aksi cetak dipanggil
├── features/                # Modul vertikal per domain bisnis
│   ├── clients/             # components/, hooks/, utils/, services/, types.ts
│   ├── projects/            # components/, hooks/, utils/, services/, types.ts
│   ├── finance/             # constants/ (PRODUCTION_COST_CATEGORIES!), components/, hooks/, utils/, services/
│   ├── leads/               # components/, hooks/, utils/, services/, types.ts
│   ├── packages/            # admin & public catalog components, services/, types.ts
│   ├── calendar/            # components/, hooks/, utils/, services/
│   ├── galleries/
│   └── settings/
├── shared/
│   ├── ui/                  # Konsolidasi satu-satunya untuk komponen UI primitives (pindahkan dari src/components/ui)
│   ├── hooks/               # Hook lintas-domain (useAuth, useMediaQuery, dll.)
│   ├── lib/                 # supabaseClient.ts, queryClient.ts, logger.ts
│   └── utils/               # formatters, currency, file, clipboard, printHelper (sanitized)
├── types/                   # Split dari src/types/index.ts menjadi file per domain + barrel index.ts
└── supabase/
    ├── migrations/          # Tambahkan baseline schema migrasi + perbaikan RLS 4 tabel katalog
    └── functions/
        └── _shared/         # Helper bersama: cors.ts (allowlist origin), auth.ts, response.ts
```

*Catatan:* Direktori `src/components/modernize/` dapat ditinjau bertahap apakah masih memiliki komponen aktif; jangan dihapus sebelum seluruh referensi diverifikasi.

---

## 8. Roadmap Refactoring Berprioritas

| Prioritas | Paket Kerja | Masalah Terkait | Metrik Keberhasilan (Terukur & Dapat Diuji) |
|---|---|---|---|
| **P0 — Keamanan & Integritas Data** | 1. Tambah verifikasi JWT, allowlist CORS, rate limit/batas ukuran prompt, dan sanitasi pesan error di `gemini-chat`; terapkan allowlist CORS di seluruh 7 Edge Functions; hapus fallback `service_role -> anon` di `send-web-push`. | C-01, H-03, H-04 | Request tanpa token ke `gemini-chat` ditolak `401`; origin di luar allowlist ditolak; missing `SUPABASE_SERVICE_ROLE_KEY` gagal cepat (`500`). |
| **P0 — Keamanan & Integritas Data** | 2. Perketat RLS pada `package_catalog`, `package_order_flow`, `package_catalog_hero`, `package_catalog_booking` (mengikuti pola `bio_link_pages`: publik hanya `SELECT` data aktif/published, tulis khusus Admin). | C-02 | Uji akses anonim `INSERT`/`UPDATE`/`DELETE` pada 4 tabel tersebut ditolak DB. |
| **P0 — Keamanan & Integritas Data** | 3. Hentikan pengambilan `leads` dan `cards` pada `isPublicFormData` di `SimplifiedDataContext`; sanitasi `invoiceTitle` & hilangkan interpolasi mentah `document.write` (pakai helper cetak aman/iframe terisolasi). | C-03, H-06 | Network tab pada route publik mencatat `0` request ke `leads`/`cards`; judul invoice dengan payload `<script>` ter-render sebagai teks biasa. |
| **P0 — Keamanan & Integritas Data** | 4. Ekspor baseline schema `CREATE TABLE` + index + FK + RLS dari database referensi ke `supabase/migrations/` (serta audit `config.toml` vs dashboard produksi). Hapus `VITE_GEMINI_API_KEY` dari `.env.example`. | C-04, H-05, M-10 | `supabase db reset` lokal berjalan sukses dari nol tanpa error relasi/tabel hilang. |
| **P1 — Stabilitas Data, Bundle & Dependency** | 5. Hapus 15 dependensi tak terpakai di `package.json`, evaluasi upgrade `exceljs` / dependency rentan, perbaiki `vite.config.ts` (`manualChunks` terpisah untuk `exceljs` & `jspdf`, `drop: ['debugger']` + biarkan `console.error`/`warn`, bersihkan aturan chunk usang, turunkan `chunkSizeWarningLimit`). | H-01, H-02, M-02, M-08 | `vendor-others` turun drastis (<600 KB target awal); jumlah advisory `bun audit` berkurang; `exceljs`/`jspdf` termuat hanya saat ekspor/cetak. |
| **P1 — Stabilitas Data, Bundle & Dependency** | 6. Ganti `DEFAULT_LIMIT = 100` dengan pagination server-side / agregasi RPC untuk laporan keuangan & KPI; ubah `safeDeleteCard` ke RPC/FK `ON DELETE SET NULL`; hapus fallback non-atomik pada `transactions.ts` (pastikan RPC ter-deploy lewat migrasi); escape filter `.or()` di `leads.ts`. | H-08, H-09, M-01 | Data >100 record tetap terhitung akurat di laporan; mutasi gagal tidak menyisakan saldo tidak sinkron; karakter `,`/`(`/`)` di pencarian leads tidak menyebabkan error. |
| **P1 — Stabilitas Data, Bundle & Dependency** | 7. Putus circular dependency `ClientProfitabilityReport <-> FinanceReportsTab` dan inversi `useFinanceCalculations -> FinanceReportsTab` dengan memindahkan konstanta/helper ke `src/features/finance/constants/productionCost.ts`. | M-03 | `0` circular dependency pada pemindaian impor `src/`. |
| **P2 — Modularisasi, CSS & Type Safety** | 8. Konsolidasi `src/index.css` & `app/index.css`, muat `print.css` secara *on-demand* hanya ketika cetak dibutuhkan; tambahkan `"sideEffects": ["*.css", "./src/init.ts"]` di `package.json`. | M-07, L-03 | Ukuran CSS initial load turun signifikan dari `457 KB`. |
| **P2 — Modularisasi, CSS & Type Safety** | 9. Pecah `SimplifiedDataContext` menjadi provider per domain / hook React Query langsung untuk mengurangi prop-drilling `App.tsx` dan blast radius re-render; hapus penggunaan `zustand` bila tetap tak dipakai; batasi channel Realtime hanya ke tabel aktif + filter. | H-12, M-05, L-02 | Tidak ada lagi 1 perubahan notifikasi yang me-render ulang seluruh halaman data utama. |
| **P2 — Modularisasi, CSS & Type Safety** | 10. Dekomposisi bertahap *God files* prioritas teratas (`CalendarView`, `LeadsPage`, `ClientKPI`, `PublicPackages`, `Packages`, `ClientsPage`, `SettingsPage`), ganti `.select('*')` dengan kolom eksplisit, ganti `alert`/`confirm`/`prompt` ke komponen dialog/toast internal, dan turunkan `any` secara bertahap dimulai dari `services/` dan `hooks/`. | H-10, H-11, M-04, M-06 | Tidak ada file komponen baru >500 baris; `any` turun terukur di tiap PR; `0` pemanggilan `alert`/`confirm`/`prompt` baru. |
| **P3 — Pengujian, E2E & Observability** | 11. Perbaiki `e2e.config.ts` (atau selaraskan dengan konfigurasi runner yang valid), tambah test E2E untuk alur kritis (login, CRUD klien/proyek, booking publik, transaksi, cetak invoice), dan tambah unit test untuk `useFinanceCalculations`, `useAuth`, `transactions.ts`, `leads.ts`, dan Edge Functions. Optimalkan `findAuthUser` di `admin-users`. | H-13, M-09, M-11 | `npx tsc --noEmit` lulus `0` error di seluruh repo; suite E2E mencakup >=5 alur kritis; cakupan unit test logika finansial meningkat. |

---

## 9. Identifikasi Risiko Perubahan & Strategi Mitigasi

| Perubahan yang Direncanakan | Risiko terhadap Fungsionalitas Berjalan | Strategi Mitigasi & Rollback |
|---|---|---|
| **Memperketat RLS 4 tabel katalog/booking (C-02)** | Halaman katalog publik (`PublicPackages`, `PublicBookingForm`) bisa gagal memuat atau mengirim order jika policy `SELECT`/`INSERT` publik tidak tepat. | Uji di staging/lokal dengan role `anon` dan `authenticated`; gunakan pola `bio_link_pages` dan pisahkan hak `SELECT` (publik untuk item aktif) vs `INSERT` (jika form order publik menulis langsung, arahkan via Edge Function/validasi ketat). |
| **Menghentikan `useLeadsQuery` & `useCardsQuery` di route publik (C-03)** | Jika ada komponen publik yang secara tidak langsung membaca data `leads`/`cards` dari context (mis. daftar bank transfer untuk pembayaran DP), halaman tersebut bisa kosong. | Audit setiap pemakaian `leads` dan `cards` di seluruh `PublicRoutes` terlebih dahulu; jika info rekening pembayaran dibutuhkan publik, sediakan tabel/view/kolom publik khusus tanpa data saldo atau internal. |
| **Menambah auth & CORS allowlist di Edge Functions (C-01, H-03)** | Preview URL (AI Studio, domain staging, Capacitor WebView) dapat terblokir oleh CORS jika allowlist terlalu sempit; fitur AI di route publik (jika ada) akan menerima `401`. | Definisikan allowlist dari environment variable (`ALLOWED_ORIGINS`) mencakup produksi + staging + origin preview/native yang sah; verifikasi seluruh pemanggil `gemini-chat` sebelum men-deploy. |
| **Mengubah `DEFAULT_LIMIT = 100` & RPC transaksi (H-08, H-09)** | Perhitungan saldo/proyeksi di `useFinanceCalculations` bisa berubah jika sebelumnya bergantung pada subset data, atau transaksi gagal bila RPC belum tersedia di database target. | Terapkan migrasi SQL RPC terlebih dahulu dan uji kompatibilitas angka terhadap snapshot data aktual; siapkan unit test regresi perhitungan keuangan sebelum mengubah query. |
| **Menghapus 15 paket & mengubah `vite.config.ts` (H-01, H-02, M-08)** | Salah satu paket mungkin masih dirujuk secara dinamis (string import/CSS/config Capacitor/PostCSS). | Hapus paket bertahap per kelompok, lalu jalankan `compile_applet`, `lint_applet`, `npm test`, dan smoke check manual pada ekspor Excel/PDF dan QR code. |
| **Konsolidasi `src/index.css` & `app/index.css` (M-07)** | Perubahan urutan cascade CSS dapat menggeser spacing, modal z-index, atau tampilan cetak. | Lakukan perbandingan visual halaman utama, modal, mobile viewport, dan print preview sebelum dan sesudah penggabungan; pindahkan `print.css` hanya setelah verifikasi trigger cetak. |
| **Mengaktifkan `strict: true` / menghapus `any` (H-11)** | Memunculkan ratusan error tipe sekaligus jika diaktifkan global. | Gunakan pendekatan bertahap (per folder `services/`, `utils/`, `features/finance/`) atau file-level strictness check di CI sambil menjaga build tetap hijau. |
| **Dekomposisi *God files* & pemecahan Context (H-10, H-12)** | Regresi state sinkronisasi (mis. cache React Query tidak ikut ter-update setelah mutasi modal). | Ekstrak satu sub-komponen/hook per commit kecil dengan menjaga interface props tetap kompatibel; jangan mengubah UI/UX maupun business logic dalam commit yang sama. |

---

*Disusun dari inspeksi langsung source code, konfigurasi build, migrasi Supabase, Edge Functions, artefak `dist/assets/`, dan hasil `bun audit` tanpa mengubah fungsionalitas aplikasi.*
