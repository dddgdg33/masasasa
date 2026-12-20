# Dokumentasi Refactoring

Dokumen ini merangkum perubahan *clean code* dan restrukturisasi modul yang dilakukan untuk meningkatkan keterbacaan, mengurangi duplikasi, memisahkan tanggung jawab komponen, dan menjaga performa aplikasi tanpa mengubah fungsionalitas yang ada.

## 1. Utilitas Bersama & Deduplikasi

- **`src/utils/file.ts`**
  - Mempertahankan helper `fileToBase64(file)` dan menambahkan `downloadBlob(blob, filename)` dengan pencabutan object URL yang aman via `setTimeout(..., 0)` untuk mencegah kebocoran memori.
  - Digunakan kembali oleh `src/utils/export.ts`, `src/utils/excelExport.ts`, dan `src/features/packages/components/RegionPricelistModal.tsx` (menggantikan implementasi `FileReader` dan anchor download manual).
- **`src/utils/clipboard.ts`**
  - Menjadikan `copyToClipboard(text)` sebagai implementasi tunggal yang memakai `logger.warn`/`logger.error` (bukan `console.*` mentah).
  - `src/utils/publicRouting.ts` kini me-re-export `copyToClipboard` dari `./clipboard` agar kompatibilitas import lama tetap terjaga.
  - Dipakai di `ChatTemplateSettings.tsx`.
- **`src/utils/lazyWithRetry.ts`**
  - Menyatukan dua implementasi duplikat (`src/routes/lazyWithRetry.ts` dan `src/utils/lazyWithRetry.ts`) ke satu modul dengan pengecekan error chunk/jaringan, loop retry yang bersih, serta opsi reload sekali per rute dengan cooldown 15 detik.
  - Menghapus `src/routes/lazyWithRetry.ts` dan memperbarui import pada `src/routes/PublicRoutes.tsx` serta `src/routes/AuthenticatedRoutes.tsx`.
- **`src/shared/utils/pdfCore.ts`**
  - Memakai kembali `formatRupiahPlain` dan `formatDateId` dari `src/utils/formatters.ts` alih-alih menduplikasi logika `Intl.NumberFormat` dan `toLocaleDateString`.
- **`src/hooks/useAuxiliaryData.ts`**
  - Mengganti `console.info` mentah dengan `logger.info`.

## 2. Penghapusan Kode Mati & Kebocoran Memori

- Menghapus deklarasi fungsi `toBase64` yang tidak pernah dipanggil di:
  - `src/features/public/components/PublicBookingForm.tsx`
  - `src/pages/settings/SettingsPage.tsx`
- **`src/pages/admin/VendorProfilePage.tsx`**
  - Menambahkan `useRef` + cleanup `useEffect` saat *unmount* untuk memanggil `URL.revokeObjectURL` pada seluruh preview gambar portofolio yang masih tersisa.
- Membersihkan import yang tidak lagi dipakai di `SettingsPage.tsx`, `ClientKPI.tsx`, `CalendarView.tsx`, dan `LeadsPage.tsx`.

## 3. Pemisahan Tanggung Jawab (Modularisasi File Besar)

- **Pengaturan (`src/pages/settings/`)**
  - Mengekstrak `src/pages/settings/components/ProjectStatusManager.tsx` dan menyatukan helper persistensi/rollback Supabase (`persistConfig`).
  - Mengekstrak `src/pages/settings/components/ChatTemplateSettings.tsx`, sekaligus menghapus duplikasi internal:
    - Komponen bersama `<WhatsAppPreviewBubble />` (sebelumnya disalin di 2 tempat).
    - Helper bersama `insertTextAtCursor(...)` (sebelumnya disalin di 3 tempat).
    - Handler bersama `handleSaveShareTemplates` (sebelumnya disalin di tombol atas dan bawah).
    - Menghapus perhitungan preview yang tidak dipakai.
  - Mengurangi ukuran `SettingsPage.tsx` lebih dari 1.000 baris.
- **Klien & KPI (`src/features/clients/`)**
  - Mengekstrak logika murni buku besar klien, rentang bulan, dan ekstraksi kota Indonesia ke `src/features/clients/utils/clientLedger.ts`.
  - Memperbarui `src/features/clients/components/ClientKPI.tsx` agar fokus pada tampilan UI.
- **Kalender Acara (`src/features/projects/`)**
  - Mengekstrak konstanta (`weekdays`, `weekdaysFull`, `hours`, `eventTypeColors`), konversi `CalendarEvent`, penentuan warna, dan algoritma tata letak kolom tumpang-tindih ke `src/features/projects/utils/calendarHelpers.ts`.
  - Memperbarui `src/features/projects/components/CalendarView.tsx` untuk memakai modul tersebut.
- **Leads (`src/pages/leads/`)**
  - Mengekstrak `escapeRegExp`, `getContactChannelIcon`, `getDaysSince`, `sourceColors`, dan `statusConfig` ke `src/pages/leads/leadConfig.tsx`.

## 4. Optimasi CSS

- **`src/index.css`**: Mengganti sisa deklarasi `transition: all` pada elemen input/textarea/select, `.glass-card-hover`, dan tombol pill horizontal dengan daftar properti transisi spesifik agar tidak memicu *layout/paint thrashing*.

## 5. Pengujian Unit Baru

- `src/features/clients/utils/clientLedger.test.ts` — menguji `monthKeyToRange`, `formatMonthKeyLabel`, `extractCityFromAddress`, dan `buildClientLedger`.
- `src/features/projects/utils/calendarHelpers.test.ts` — menguji `calendarEventToProject`, `getEventTiming`, `getCompactEventTitle`, dan `getEventColumnLayout`.

## 6. Catatan di Luar Cakupan

- Error tipe bawaan pada `e2e.config.ts` di luar direktori `src/` tidak diubah agar tidak memengaruhi konfigurasi pengujian eksternal.
- Komponen library bersama yang belum terhubung di rute aktif tetap dipertahankan agar tidak menghapus komponen yang mungkin disiapkan untuk pengembangan lanjutan atau terdokumentasi di `src/shared/README_UIUX_COMPONENTS.md`.
