# PRD, FLOW & DESIGN — APLIKASI MOBILE "MASSA.PHOTO"

> **Dokumen tunggal** yang menggabungkan **PRD**, **Flow**, dan **Design** untuk aplikasi mobile MASSA.PHOTO (ERP mini wedding vendor).
>
> - **Bentuk**: aplikasi mobile Android/iOS (Capacitor) + web. `appId = com.weddfin.app`, `appName = "MASSA.PHOTO"`.
> - **Sumber**: kode aktual (`src/`) + skema database produksi (kini ditulis ulang memakai Supabase CLI `db query --remote --read-only`), project `massa-photo` (`nrzrbgxrmtyscgyhdbke`).
> - **Tanggal**: 2026-12-16 · **Versi**: 1.0 (gabungan).
> - **Isi**: Bagian A = PRD · Bagian B = Design (struktur layar, navigasi, data) · Bagian C = Flow (alur teknis).

---

# BAGIAN A — PRD (PRODUCT REQUIREMENTS)

## A.1 Latar Belakang & Masalah

Vendor dokumentasi pernikahan mengelola puluhan acara per tahun, sering **langsung dari lokasi acara (di lapangan)**. Alur kerja tersebar: leads di chat, jadwal di kepala/kalender, keuangan di spreadsheet, honor kru dicatat manual. Masalah:

- Data pelanggan tersebar & status sulit dilacak.
- Risiko dobel-booking jadwal kru.
- Sulit menghitung laba-rugi per acara dari ponsel.
- Pembayaran (DP, cicilan, honor) rawan salah catat.
- Pengantin sering menanyakan status & hasil pengerjaan.

**Solusi**: satu aplikasi mobile yang menutup seluruh siklus bisnis dari mana saja — lead → acara → tim → keuangan → dokumen → portal publik.

## A.2 Tujuan

| # | Tujuan | Metrik keberhasilan |
| :- | :--- | :--- |
| G1 | Kelola bisnis dari ponsel | ≥ 90% tugas harian selesai dari mobile |
| G2 | Sentralisasi data pelanggan | 100% lead & klien tercatat dengan status |
| G3 | Cegah bentrok jadwal | 0 insiden dobel-booking kru |
| G4 | Keuangan transparan di ponsel | Laba-rugi per acara tersedia < 3 ketukan |
| G5 | Kurangi tanya-jawab manual | Pengantin/kru swalayan via portal |

**Non-Tujuan**: bukan marketplace konsumen, bukan alat editing foto/video, bukan akuntansi bersertifikat pajak.

## A.3 Target Perangkat & Pengguna

- Ponsel Android (utama) & iOS; web tetap didukung. Orientasi potret; target sentuh ≥ 44px; aman notch/home indicator.

| Persona | Peran | Kebutuhan utama di ponsel |
| :--- | :--- | :--- |
| **Pemilik / Admin** | `role = 'Admin'` | Semua tab, kelola user & konfigurasi |
| **Staf Operasional** | `role = 'Member'` | Hanya modul di `permissions` |
| **Pengantin** | Akses bertoken | Cek status, invoice, kuitansi via `/portal/:accessId` |
| **Kru Freelance** | Akses bertoken | Cek jadwal & honor via `/freelancer-portal/:accessId` |

## A.4 Fitur (Functional Requirements)

### Autentikasi & Otorisasi
- **FR-A1** Login email+password via Supabase Auth.
- **FR-A2** Ambil `role`/`permissions` dari tabel `users`.
- **FR-A3** Akun tak terdaftar ditolak.
- **FR-A4** Tab/menu difilter sesuai `permissions`; layar tanpa izin menampilkan `AccessDenied`.
- **FR-A5** Logout lokal & auto-logout saat sesi kedaluwarsa.

### Calon Pengantin (Leads)
- **FR-L1** CRUD lead (kontak, saluran, status: Diskusi, Follow Up, Dikonversi, Ditolak).
- **FR-L2** Tampilan Kanban/List + analitik sumber lead.
- **FR-L3** Konversi lead → klien + acara + (opsional) transaksi DP + update saldo.
- **FR-L4** Terima lead dari form publik.

### Pengantin (Clients)
- **FR-C1** CRUD klien (WA, Instagram, alamat, tipe).
- **FR-C2** Kartu ringkas (total, lunas, piutang).
- **FR-C3** Catat pembayaran bertahap → transaksi + update saldo + status acara.
- **FR-C4** Tautan & QR Portal Pengantin (`portal_access_id`).
- **FR-C5** Terbitkan invoice/kuitansi (PDF dari ponsel).

### Acara Pernikahan (Projects)
- **FR-P1** CRUD acara (paket, tanggal, lokasi, biaya, sub-status).
- **FR-P2** Siklus: Booking → Persiapan → Hari H → Editing → Selesai.
- **FR-P3** Progres (0–100%), Kanban, analitik.
- **FR-P4** Biaya tambahan (cetak, transport, custom) masuk invoice.
- **FR-P5** Checklist hari H & konfirmasi sub-status oleh pengantin.

### Kalender
- **FR-K1** 6 mode: Bulan, Minggu, Hari, Agenda, Tim, Pengantin.
- **FR-K2** Filter + penanda bentrok. **FR-K3** Agenda internal.
- **FR-K4** Ekspor `.ics` & sinkron Google Calendar.

### Tim & Payroll
- **FR-T1** CRUD tim internal & mitra freelance. **FR-T2** Penugasan kru per acara.
- **FR-T3** Rekap honor belum lunas. **FR-T4** Buat slip gaji (multi-penugasan) → kas keluar + potong saldo.
- **FR-T5** Tanda tangan digital + unduh PDF slip. **FR-T6** Portal freelance.

### Keuangan
- **FR-F1** CRUD transaksi (INCOME/EXPENSE/TRANSFER) → menyesuaikan saldo rekening.
- **FR-F2** Manajemen rekening (`cards`). **FR-F3** Kantong anggaran (`pockets`) — *belum terpakai*.
- **FR-F4** Chart arus kas + donut kategori. **FR-F5** Laporan mutasi/per rekening/laba-rugi acara; ekspor CSV.

### Katalog & Pemasaran
- **FR-M1** CRUD paket & add-on. **FR-M2** CRUD kode promo. **FR-M3** Galeri/pricelist publik.

### Dokumen
- **FR-D1** Invoice dari data acara → PDF/WhatsApp. **FR-D2** Kuitansi. **FR-D3** Kontrak (*belum ke UI*).

### Halaman Publik (tanpa login)
- **FR-PU1** Profil vendor · **FR-PU2** Link-in-bio · **FR-PU3** Portofolio · **FR-PU4** Paket/booking/testimoni publik · **FR-PU5** Portal Pengantin/Freelance/Galeri · **FR-PU6** Invoice & kuitansi publik.

### Analitik & Konfigurasi
- **FR-R1** KPI klien: kepuasan/NPS, rata-rata kontrak, konversi lead. **FR-R2** Statistik dashboard.
- **FR-S1** Identitas bisnis, logo & TTD, warna brand (white-label). **FR-S2** Kategori & template.
- **FR-S3** Kelola user (edge `admin-users`). **FR-S4** Override teks UI. **FR-S5** **Skala UI mobile (0.4×–1.4×)** & Web Push.

## A.5 Kebutuhan Non-Fungsional

| Kategori | Persyaratan |
| :--- | :--- |
| **Platform** | Android/iOS (Capacitor) + web; potret. |
| **Realtime** | Perubahan antar perangkat tampil tanpa refresh (18 tabel). |
| **Offline-first** | Mutasi saat offline tersimpan & dikirim ulang saat online. |
| **Performa** | Lazy-load + prefetch saat tab disentuh; animasi hanya transform/opacity. |
| **Ergonomi** | Target sentuh ≥ 44px; umpan balik tekan. |
| **Safe area** | Hormati notch/home indicator (`--safe-area-inset-*`). |
| **Aksesibilitas** | Skala UI 0.4×–1.4×; label tab terbaca. |
| **White-label** | Warna brand dari data tanpa build ulang. |
| **Dokumen** | Unduh PDF (invoice, kuitansi, slip) dari ponsel. |
| **Keamanan** | RLS aktif; **perlu pengetatan** (lihat A.9). |

## A.6 Ruang Lingkup Rilis

**Sudah ada**: Autentikasi, Leads, Booking, Klien, Acara, Kalender, Tim & Payroll, Keuangan, Paket, Promo, Galeri, Invoice, KPI, Profil Vendor, Link Publik, Pengaturan, seluruh portal publik, navigasi tab bawah + bottom sheet, skala UI mobile.

**Belum / setengah jadi**:

| Item | Status |
| :--- | :--- |
| Kontrak kerja (`contracts`) | Tabel ada, tanpa service/UI |
| Checklist hari H (`wedding_day_checklists`) | Tabel ada, belum aktif |
| Kantong anggaran (`pockets`) | Tabel ada, 0 baris |
| Agenda internal (`calendar_events`) | Tabel ada, 0 baris |
| `ViewType.ASSETS / SOCIAL_MEDIA_PLANNER / MARKETING` | Enum ada, tanpa layar |

## A.7 Kriteria Penerimaan

- **AC-1** Konversi lead → klien + acara + (opsional) transaksi + saldo ter-update.
- **AC-2** Menambah pembayaran memperbarui `amount_paid`, `payment_status`, saldo rekening.
- **AC-3** Pembayaran honor kru → slip + EXPENSE + pemotongan saldo.
- **AC-4** Perubahan tampil di perangkat lain tanpa refresh.
- **AC-5** Portal Pengantin/Freelance dapat dibuka tanpa login via tautan bertoken.
- **AC-6** Warna brand dari `profiles.brand_color` mengubah tema & halaman publik.
- **AC-7** Pengguna tanpa izin tidak dapat membuka layar terbatas.
- **AC-8** Hanya `Admin` dapat mengelola user via `admin-users`.
- **AC-9** Seluruh tab/menu mobile terjangkau satu tangan, target sentuh ≥ 44px.
- **AC-10** Mutasi saat offline tersimpan & terkirim saat online.

## A.8 Risiko & Mitigasi

| # | Risiko | Dampak | Mitigasi |
| :- | :--- | :--- | :--- |
| 1 | **RLS permisif** (`ALL` untuk `public`) → `anon` akses penuh | Kritis (APK dapat dibongkar) | Policy `TO authenticated` + kepemilikan; cabut `anon` selain tabel publik |
| 2 | Otorisasi hanya di klien (`permissions` di localStorage) | Tinggi | Pindah ke `app_metadata`/JWT + validasi Edge Function |
| 3 | Tanpa foreign key | Sedang | Tambah FK relasi inti |
| 4 | Tabel "tidur" & `ViewType` tanpa layar | Rendah | Implementasi / hapus |

## A.9 Keamanan (Catatan Penting)

Dari inspeksi database produksi: **28 tabel mengaktifkan RLS, namun mayoritas policy `"Allow all for <tabel>"` dengan `TO public` dan `FOR ALL`**. Karena `public` mencakup `anon` **dan** `authenticated`, dan `anon key` tertanam di bundle aplikasi, siapa pun yang mengekstrak APK dapat **membaca & memodifikasi seluruh data** tanpa login. **Prioritas #1**: ganti policy menjadi `TO authenticated` + berbasis kepemilikan, dan pindahkan otorisasi ke sisi server.

---

# BAGIAN B — DESIGN

Meliputi **Design Antarmuka (struktur layar & navigasi)** dan **Design Data (skema tabel & pemetaannya)**.

## B.1 Kerangka Aplikasi Mobile (App Shell)

```
┌─────────────────────────────────────────────┐
│  Header (sticky)                            │  ← aman notch: + safe-area-top
│  [menu]  Judul Layar   [cari] [🔔] [avatar]  │
├─────────────────────────────────────────────┤
│  KONTEN LAYAR (view aktif)                  │
│  • lazy-load + ErrorBoundary per-rute       │
│  • scroll vertikal (potret)                 │
├─────────────────────────────────────────────┤
│  Bottom Nav (tab tetap)                     │  ← + safe-area-bottom
│  🏠Beranda  👥Pengantin  💰Keuangan  ⊞Lainnya│
└─────────────────────────────────────────────┘
        ↑ tap "Lainnya" → Bottom Sheet "Menu Lainnya"
```

- **Header** ([`Header.tsx`](../../src/layouts/Header.tsx)): judul, tombol menu, pencarian global, notifikasi (badge unread), profil & logout.
- **Bottom Nav** ([`BottomNavBar.tsx`](../../src/layouts/BottomNavBar.tsx)): tab tetap + **prefetch** saat disentuh.
- **Skala UI**: mengikuti `profiles.mobile_ui_scale` (0.4×–1.4×). **Tema**: `profiles.brand_color` (white-label).

## B.2 Navigasi Utama (Tab Bawah)

| Tab | Ikon | `ViewType` | Layar |
| :-- | :--- | :--- | :--- |
| **Beranda** | Home | `DASHBOARD` | Dashboard |
| **Pengantin** | Users | `CLIENTS` | Data Pengantin (Hub) |
| **Keuangan** | Dollar | `FINANCE` | Keuangan |
| **Lainnya** | Grid | — | Buka bottom sheet |

**Bottom sheet "Menu Lainnya"** ([`MoreMenuSheet`](../../src/layouts/BottomNavBar.tsx)):

| Grup | Item (`ViewType`) |
| :--- | :--- |
| **Manajemen** | Calon Pengantin · Booking · Pembayaran (`TEAM`) |
| **Produk & Layanan** | Package · Laporan Pengantin (`CLIENT_REPORTS`) · Daftar Invoice (`INVOICES`) · Kalender · Promo & Katalog · Pricelist Publik (`GALLERY`) |
| **Pengaturan** | Profil Vendor · Link Publik · Pengaturan |

> Item tanpa izin (`permissions`) tidak ditampilkan.

## B.3 Daftar Layar Terautentikasi

Dispatcher: [`AuthenticatedRoutes.tsx`](../../src/routes/AuthenticatedRoutes.tsx). Layar tanpa izin → `<AccessDenied/>`.

| # | Layar | `ViewType` | Rute | File | Isi |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | Dashboard | `DASHBOARD` | `#/dashboard` | [`DashboardPage.tsx`](../../src/pages/dashboard/DashboardPage.tsx) | Kartu statistik, quick links, grafik kas, acara terdekat, testimoni |
| 2 | Data Pengantin (Hub) | `CLIENTS` | `#/clients` | [`DataPengantinHub.tsx`](../../src/pages/pengantin/DataPengantinHub.tsx) | Statistik, kartu klien, detail multi-tab, catat bayar, invoice, portal/QR |
| 3 | Keuangan | `FINANCE` | `#/finance` | [`FinancePage.tsx`](../../src/pages/finance/FinancePage.tsx) | 7 tab: Transaksi, Kantong, Rekening, Arus Kas, Laporan Mutasi, per Rekening, Laba-Rugi Acara |
| 4 | Calon Pengantin | `Calon Pengantin` | `#/prospek` | [`LeadsPage.tsx`](../../src/pages/leads/LeadsPage.tsx) | Pipeline Kanban/List, form lead, konversi, analitik |
| 5 | Booking | `BOOKING` | `#/booking` | [`BookingPage.tsx`](../../src/pages/booking/BookingPage.tsx) | Daftar booking dari form publik |
| 6 | Pembayaran (Tim & Vendor) | `TEAM` | `#/team` | [`TeamPage.tsx`](../../src/pages/team/TeamPage.tsx) | 4 tab: Tim Internal, Mitra Vendor, Fee Belum Lunas, Analitik; slip gaji; portal freelance |
| 7 | Kalender | `CALENDAR` | `#/calendar` | [`CalendarView`](../../src/features/projects/components/CalendarView.tsx) | 6 mode, filter, bentrok jadwal, ekspor `.ics` |
| 8 | Laporan Pengantin (KPI) | `CLIENT_REPORTS` | `#/client-reports` | [`ClientKPI`](../../src/features/clients/components/ClientKPI.tsx) | KPI, NPS, rata-rata kontrak, sumber lead |
| 9 | Daftar Invoice | `INVOICES` | `#/invoices` | [`InvoicePage.tsx`](../../src/pages/finance/InvoicePage.tsx) | Terbitkan invoice, pratinjau, unduh/bagikan PDF |
| 10 | Package | `PACKAGES` | `#/packages` | [`Packages`](../../src/features/packages/Packages.tsx) | Katalog paket & add-on (CRUD) |
| 11 | Promo & Katalog | `PROMO_CODES` | `#/promo-codes` | [`PromoCodes`](../../src/features/promo/PromoCodes.tsx) | Kode promo (persen/nominal, kuota, kedaluwarsa) |
| 12 | Pricelist Publik | `GALLERY` | `#/gallery` | [`GalleryUpload`](../../src/features/public/components/GalleryUpload.tsx) | Unggah galeri + tautan booking |
| 13 | Profil Vendor | `VENDOR_PROFILE` | `#/vendor-profile` | [`VendorProfilePage.tsx`](../../src/pages/admin/VendorProfilePage.tsx) | Editor konten publik, portofolio |
| 14 | Link Publik | `BIO_LINKS` | `#/bio-links` | [`BioLinksPage.tsx`](../../src/pages/admin/BioLinksPage.tsx) | Kelola `bio_link_pages` |
| 15 | Pengaturan | `SETTINGS` | `#/settings` | [`SettingsPage.tsx`](../../src/pages/settings/SettingsPage.tsx) | Identitas, logo/TTD, warna brand, status, kategori, user, **skala UI**, Web Push |

**Pola tampilan mobile**: daftar = kartu bertumpuk; detail/form = layar penuh atau **bottom sheet**; aksi cepat = FAB/tombol atas.

**Modal/bottom sheet kunci**: `ClientDetailModal`, `ProjectDetailModal`, `ProjectFormModal`, `ReceiptModal`, `PortalShareModal` (QR), `InvoiceModal`, `LeadFormModal`, `ConvertLeadModal`, `TeamMemberDetailModal`, `PaymentSlipDocument`, `SignaturePad`, `PDFViewer`, `FinanceFormModal`, `EventPanel`, `GlobalSearch`, `NotificationCenter`.

## B.4 Layar Publik (Tanpa Login)

| Layar | Rute | Catatan |
| :--- | :--- | :--- |
| Home/Landing | `#/home` | Redirect `#/dashboard` bila login |
| Login | `#/login` | `signInWithPassword` |
| Profil Vendor publik | `#/`, `#/profile` | Root: redirect bila login |
| Link-in-bio | `#/link`, `#/link/:slug`, `#/:slug` | Slug di luar slug terpesan |
| Portofolio | `#/portfolio/:id` | |
| Paket publik | `#/public-packages` | Katalog + form |
| Booking publik | `#/public-booking` | → leads/clients |
| Form lead publik | `#/public-lead-form` | |
| Form testimoni | `#/feedback` | → `client_feedback` |
| Form saran | `#/suggestion-form` | → `leads` |
| Galeri publik | `#/gallery/:id` | `galleries.public_id` |
| Router publik | `#/public/:slug` | |
| Invoice publik | `#/portal/invoice/:id`, `#/invoice/:id` | |
| Kuitansi publik | `#/portal/receipt/:id`, `#/receipt/:id` | |
| Portal Pengantin | `#/portal/:accessId` | Token `clients.portal_access_id` |
| Portal Freelance | `#/freelancer-portal/:accessId` | Token `team_members.portal_access_id` |

## B.5 Alur Navigasi Mobile

```mermaid
flowchart TD
    OPEN[Buka aplikasi] --> Q{Sudah login?}
    Q -->|Belum| PUB[PublicRoutes: Home / Login / Profil / Portal]
    Q -->|Ya| APP[AuthenticatedRoutes]
    APP --> TAB1[Tab: Beranda]
    APP --> TAB2[Tab: Pengantin]
    APP --> TAB3[Tab: Keuangan]
    APP --> TAB4[Tab: Lainnya → Bottom Sheet]
    TAB4 --> G1[Manajemen: Calon Pengantin, Booking, Pembayaran]
    TAB4 --> G2[Produk: Package, Laporan Pengantin, Invoice, Kalender, Promo, Pricelist]
    TAB4 --> G3[Pengaturan: Profil Vendor, Link Publik, Pengaturan]
    TAB1 -.quick links.-> TAB2
    TAB1 -.quick links.-> TAB3
    G1 -->|Konversi lead| TAB2
    TAB2 -->|Catat bayar| TAB3
    G1 -->|Bayar honor| TAB3
```

**Persimpangan utama**: konversi lead (→ Pengantin), catat pembayaran (→ Keuangan), bayar honor (→ Keuangan).

**Deep-link notifikasi**: `handleNavigation(view, action, notificationId)` → hash `/<view>?action=&id=&tab=&notifId=` → membuka layar + modal/tab + menandai notif terbaca.

**Aturan redirect & kembali**:

| Skenario | Perilaku |
| :--- | :--- |
| Belum login + rute internal | Tampilkan **Login** |
| Sudah login + `/home`/root | Redirect tab **Beranda**/rute terakhir (`weddfin-lastRoute`) |
| Sheet/modal terbuka | Tombol kembali menutup sheet/modal |
| Tanpa izin | `<AccessDenied/>` |
| Pasca-logout | Hapus `weddfin-lastRoute`, buka `#/home` |
| Sesi kedaluwarsa | `queryClient.clear()` + reset auth |
| `#/projects`, `#/proyek`, `#/acara` | Dialihkan ke `CLIENTS` |

## B.6 Design Data — Skema & Pemetaan ke Layar

**Skema produksi**: **28 tabel**, **0 foreign key**, **RLS aktif di semua tabel** (lihat A.9 untuk risiko).

| Tabel | Baris (≈) | Kegunaan | Layar mobile |
| :--- | --: | :--- | :--- |
| `add_ons` | 30 | Layanan tambahan | Package, konversi lead |
| `bio_link_pages` | 1 | Link-in-bio publik | Link Publik |
| `calendar_events` | 0 | Agenda internal | Kalender *(kosong)* |
| `cards` | 2 | Rekening/dompet | Keuangan ▸ Rekening |
| `client_feedback` | 1 | Testimoni/rating | Laporan Pengantin, Dashboard, form testimoni |
| `clients` | 48 | CRM pengantin | Tab Pengantin, Portal Pengantin |
| `contracts` | 1 | Perjanjian kerja | *(belum ada layar)* |
| `galleries` | 1 | Galeri/pricelist publik | Pricelist Publik, Galeri |
| `google_calendar_feed_tokens` | 1 | Token feed ICS | Kalender (sinkron GCal) |
| `leads` | 232 | Pipeline prospek | Calon Pengantin, Booking |
| `notifications` | 288 | Notifikasi in-app | Header (lonceng) |
| `packages` | 30 | Katalog paket | Package, konversi lead |
| `pockets` | 0 | Kantong anggaran | Keuangan ▸ Kantong *(kosong)* |
| `profiles` | 1 | Profil vendor + konfigurasi | Pengaturan, Profil Vendor |
| `project_add_ons` | 27 | Pivot acara ↔ add-on | Pengantin, Package |
| `project_team_assignments` | 84 | Penugasan kru | Pengantin, Kalender |
| `projects` | 48 | Acara pernikahan | Tab Pengantin, Kalender, Keuangan |
| `promo_codes` | 9 | Voucher diskon | Promo & Katalog |
| `push_subscriptions` | 17 | Langganan Web Push | Pengaturan |
| `team_members` | 19 | Tim & mitra | Pembayaran, Portal Freelance |
| `team_payment_records` | 92 | Slip gaji | Pembayaran |
| `team_project_payments` | 84 | Honor per penugasan | Pembayaran ▸ Fee Belum Lunas |
| `transactions` | 270 | Buku besar kas | Keuangan, Pengantin, Invoice |
| `ui_text_overrides` | 1 | Override teks UI | Semua layar |
| `users` | 2 | Akun aplikasi (role/izin) | Pengaturan, Login |
| `vendor_portfolios` | 2 | Portofolio karya | Profil Vendor, Portofolio |
| `vendor_profiles` | 1 | Konten profil publik | Profil Vendor publik |
| `wedding_day_checklists` | 2 | Checklist hari H | *(belum aktif)* |

**Relasi logis (tanpa FK fisik)**: `projects.client_id → clients.id`, `projects.package_id → packages.id`, `transactions.project_id → projects.id`, `transactions.card_id → cards.id`, `transactions.pocket_id → pockets.id`, `project_add_ons.project_id/add_on_id`, `project_team_assignments.project_id/member_id`, `team_project_payments.project_id/member_id`, dll.

**Catatan design data**: kolom `profiles.mobile_ui_scale` (numeric, 0.4–1.4) mengatur skala UI mobile; beberapa kolom sengaja didenormalisasi untuk snapshot historis (`projects.client_name`, `team_project_payments.team_member_name`).

**Rekomendasi**: tambahkan foreign key relasi inti; ketatkan policy RLS; dokumentasikan kolom jsonb & denormalisasi.

---

# BAGIAN C — FLOW (ALUR TEKNIS)

## C.1 Arsitektur Data

```mermaid
flowchart LR
    UI[Layar mobile] -->|hook React Query| RQ[(React Query Cache)]
    UI -->|service CRUD| SRV[src/services/*]
    SRV -->|supabase-js| SB[(Supabase Postgres)]
    SB -->|postgres_changes| RT[Realtime Channel]
    RT -->|invalidate/setQueryData| RQ
    RQ -->|render| UI
```

React Query = **single source of truth**; setter context = **optimistic update**; realtime memperbarui cache.

## C.2 Flow Autentikasi

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant L as LoginPage
    participant A as Supabase Auth
    participant DB as Tabel users
    participant Q as QueryClient
    U->>L: email + password
    L->>A: signInWithPassword()
    alt Gagal
        A-->>L: error → "Email atau kata sandi salah"
    else Berhasil (JWT authenticated)
        A-->>L: session
        L->>DB: select users where email
        alt User tidak ada
            L->>A: signOut() → "Akun belum terdaftar"
        else User ada
            DB-->>L: id, full_name, role, permissions
            L->>Q: restoreQueryCache(user.id)
            L-->>U: tab Beranda
        end
    end
```

**Boot guard**: verifikasi `getSession()` → bila tidak ada sesi, `queryClient.clear()` + reset; listener `SIGNED_OUT` memaksa logout. **Logout**: `signOut({ scope: 'local' })` → clear cache → buka `#/home`.

## C.3 Flow Pengelolaan Data

```mermaid
flowchart TD
    A[User aksi] --> O[Optimistic: setQueryData]
    O --> R[UI langsung berubah]
    R --> S[Service → Supabase]
    S -->|sukses| K[Realtime konfirmasi / invalidate]
    S -->|gagal / offline| RB[Rollback / antre & ulang]
```

**Realtime** (1 channel `global-realtime-channel`, **18 tabel**): transactions, clients, projects, cards, pockets, leads, team_members, packages, add_ons, client_feedback, calendar_events, project_add_ons, project_team_assignments, promo_codes, profiles, team_project_payments, team_payment_records, notifications.

## C.4 Flow Offline-First

```mermaid
flowchart TD
    A[Aksi saat offline di lokasi acara] --> B[Simpan ke IndexedDB]
    B --> C[syncManager tandai pending]
    C --> D{Kembali online?}
    D -->|Ya| E[Kirim ulang mutasi]
    E -->|sukses| F[Hapus antrean + invalidate cache]
    E -->|gagal| G[Tetap antrean, coba lagi]
```

## C.5 Flow Bisnis Kunci

**Konversi lead**: `ConvertLeadModal` → `INSERT clients` → `INSERT projects` → (DP) `INSERT transactions` + `UPDATE cards` → `UPDATE leads(status=CONVERTED)`.

**Pencatatan pembayaran**: `createTransaction(INCOME)` → (opsional) `updateCardBalance` → `amountPaid += amount` → set `payment_status` (Lunas/DP/Belum) → `UPDATE projects`.

**Payroll**: pilih beberapa `team_project_payments` (Unpaid) → `INSERT team_payment_records` → `UPDATE team_project_payments(Paid)` → `INSERT transactions(EXPENSE)` → kurangi saldo `cards/pockets` → tanda tangan + PDF.

## C.6 Flow Push & Edge Functions

```mermaid
flowchart LR
    W[App mobile] -->|JWT Bearer| EF1[admin-users] --> DB[(Postgres)]
    W -->|JWT Bearer| EF2[admin-update-user-password] --> DB
    W --> EF3[dashboard-stats] --> DB
    W --> EF4[project-analytics] --> DB
    W --> EF5[gemini-chat]
    W --> EF6[google-calendar-sync] --> GC[Google Calendar]
    GC --> EF7[google-calendar-feed] --> W
    W --> EF8[send-web-push] --> PS[(push_subscriptions)]
```

**Push**: app berlangganan VAPID → `push_subscriptions`; notifikasi tampil di Header dan di-tap → **deep-link** ke layar/modal.

## C.7 Flow Routing

```mermaid
flowchart TD
    H[window.location.hash] --> P[parse path + query]
    P --> V[resolveAuthenticatedViewFromHash]
    V -->|match| AV[setActiveView]
    P -->|action/id/tab/notifId| IA[setInitialAction]
    P -->|notifId| MR[markNotificationRead]
    AV --> R[Render layar]
    IA --> R
```

## C.8 Ringkasan Flow

| Flow | Mekanisme | Berkas kunci |
| :--- | :--- | :--- |
| Autentikasi | Supabase Auth + tabel `users` + boot guard | `src/hooks/useAuth.ts`, `src/pages/auth/LoginPage.tsx` |
| Baca/Tulis data | React Query optimistic + service CRUD | `src/contexts/SimplifiedDataContext.tsx`, `src/hooks/queries.ts` |
| Realtime | 1 channel, 18 tabel | `src/contexts/SimplifiedDataContext.tsx` |
| Offline | IndexedDB + syncManager + cache persistence | `src/hooks/useOfflineSync.ts` |
| Routing | hash + `ViewType` + deep-link | `src/hooks/useAppRouting.ts` |
| Backend | 8 edge functions | `supabase/functions/*` |
