# Dokumentasi Tahap 4 — Performance

Dokumen ini mencatat seluruh perbaikan performa pada aplikasi **MASSA.PHOTO** sesuai rencana di `ARCHITECTURE_AUDIT.md`, tanpa mengubah desain UI/UX, fitur, maupun *business logic*.

---

## 1. Masalah yang Ditemukan

1. **Chunk `vendor-others` Terlalu Besar (`1,806.46 kB` / `483.88 kB` gzip)**
   - Aturan `manualChunks` di `vite.config.ts` memakai path dengan *leading slash* (`/node_modules/pdfjs-dist/`, `/node_modules/html2canvas/`, `/node_modules/xlsx/`) dan belum memisahkan `exceljs`, `jspdf`, `canvg`, `dompurify`, `pako`, serta `core-js`/`regenerator-runtime`. Akibatnya hampir seluruh pustaka berat masuk ke `vendor-others` dan memicu peringatan ukuran *chunk*.
2. **ExcelJS Dimuat Secara Eager pada Boot Awal & Halaman Utama**
   - `FinancePage.tsx` dan `ClientsPage.tsx` mengimpor `financeExport.ts` / `clientExport.ts` secara statis, sedangkan `excelExport.ts` memiliki runtime `import ExcelJS` walau hanya memakai tipenya. Selain itu, karena `pako` ikut terbawa ke chunk yang sama dengan `exceljs`, bundle utama `index-*.js` ikut melakukan *side-effect import* terhadap `vendor-exceljs` (`1,041.62 kB`).
3. **16 Dependency Tidak Terpakai di `package.json`**
   - Audit impor codebase menunjukkan 14 runtime dependency (`@emotion/cache`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`, `@mui/material`, `@tabler/icons-react`, `i18next`, `react-i18next`, `lodash`, `react-helmet`, `react-router`, `simplebar-react`, `stylis-plugin-rtl`, `xlsx`) serta 2 devDependency (`@types/lodash`, `@types/react-helmet`) tidak memiliki satu pun impor di source code.
4. **CSS Cetak Dimuat Secara Sinkron & Memiliki Duplikasi**
   - `src/main.tsx` mengimpor `src/styles/print.css` secara sinkron ke bundel CSS utama (`index-*.css` `464.08 kB` / `58.17 kB` gzip), sehingga ~45 kB aturan `@media print` memblokir *initial render* layar. Di dalam `print.css` juga terdapat blok duplikat persis untuk `.print-slip-compact`.
5. **Lazy Loading & Re-render yang Belum Optimal**
   - `DataPengantinHub` di `src/routes/AuthenticatedRoutes.tsx` masih diimpor secara statis.
   - `src/App.tsx` membuat array fallback `[]`, objek `EMPTY_TOTALS`, `appData`, dan callback `onBackToDashboard` baru pada setiap render ke `AuthenticatedRoutes`.
   - `useProjectTransactionsQuery` di `src/hooks/queries.ts` tidak mengurutkan `projectIds`, sehingga urutan ID yang berbeda menghasilkan cache key React Query yang terpisah untuk himpunan data yang sama.

---

## 2. Solusi yang Diterapkan

### A. Pembersihan Dependency Tidak Terpakai (`package.json`)
- Menghapus 14 runtime dependency dan 2 devDependency terverifikasi 0 pemakaian di codebase.
- Tetap mempertahankan `@capacitor/*` (untuk build Android/iOS native) dan `dotenv` (untuk skrip migrasi/kompresi di `scripts/*.mjs`).

### B. Code Splitting & Lazy Loading (`vite.config.ts`, `AuthenticatedRoutes.tsx`, `FinancePage.tsx`, `ClientsPage.tsx`, `excelExport.ts`)
- Memperbaiki dan memperluas `manualChunks` di `vite.config.ts`: memisahkan `vendor-exceljs`, `vendor-pako`, `vendor-jspdf`, `vendor-pdfjs`, `vendor-html2canvas`, `vendor-canvg`, `vendor-dompurify`, dan `vendor-polyfills`, serta menghapus aturan mati `vendor-xlsx`.
- Memisahkan `pako` ke `vendor-pako` agar chunk awal (`index-*.js`) tidak lagi mengimpor `vendor-exceljs` secara *eager*.
- Mengubah impor `ExcelJS` di `src/utils/excelExport.ts` menjadi `import type ExcelJS`.
- Mengubah impor `financeExport` di `src/pages/finance/FinancePage.tsx` (melalui helper `withFinanceExport` dengan `.catch`) dan `clientExport` di `src/pages/clients/ClientsPage.tsx` menjadi dynamic `import()` saat tombol export diklik.
- Memindahkan `DataPengantinHub` di `src/routes/AuthenticatedRoutes.tsx` ke `lazyWithRetry` dengan pembungkus `<Suspense fallback={<LoadingState />}>`.

### C. Optimasi CSS (`src/styles/print.css`, `src/main.tsx`)
- Menghapus blok duplikat `.print-slip-compact` di `src/styles/print.css`.
- Mengubah pemuatan `src/styles/print.css` di `src/main.tsx` menggunakan `?url` + injeksi `<link rel="stylesheet" media="print" data-print-css="true">`, sehingga CSS cetak diunduh secara non-blocking dan tidak membebani CSS layar awal.
- Aturan di `app/index.css` tetap dipertahankan utuh agar kompatibilitas penuh dengan seluruh tampilan mobile dan suite tes (`MobileDisplayPanel.test.tsx`).

### D. Pengurangan Unnecessary Re-render & Optimasi Query (`src/App.tsx`, `src/hooks/queries.ts`)
- Mengangkat `EMPTY_LIST` dan `EMPTY_TOTALS` ke level modul serta me-memoize `handleBackToDashboard` dan `appData` (`useCallback` + `useMemo`) di `src/App.tsx`.
- Mengurutkan `uniqueIds` di `useProjectTransactionsQuery` (`src/hooks/queries.ts`) agar query key stabil untuk himpunan ID proyek yang sama.
- Memastikan seluruh domain context (`CrmDataContext`, `FinanceDataContext`, `CatalogDataContext`, `SimplifiedDataContext`) sudah memakai `useMemo`/`useCallback` serta `useRealtimeSync` menjaga satu channel Realtime dengan debounce 300ms.

---

## 3. Daftar File yang Diubah

| File | Perubahan |
| --- | --- |
| `/package.json` | Menghapus 14 runtime dependency & 2 devDependency yang tidak terpakai. |
| `/vite.config.ts` | Memisahkan chunk vendor berat (`exceljs`, `pako`, `jspdf`, `pdfjs-dist`, `html2canvas`, `canvg`, `dompurify`, `polyfills`) & menghapus aturan mati `vendor-xlsx`. |
| `/src/main.tsx` | Memuat `src/styles/print.css` sebagai asset `media="print"` non-blocking. |
| `/src/styles/print.css` | Menghapus blok duplikat `.print-slip-compact`. |
| `/src/utils/excelExport.ts` | Mengubah `import ExcelJS` menjadi `import type ExcelJS`. |
| `/src/pages/finance/FinancePage.tsx` | Dynamic import `financeExport` saat aksi CSV/Excel dipicu. |
| `/src/pages/clients/ClientsPage.tsx` | Dynamic import `clientExport` saat aksi export Excel dipicu. |
| `/src/routes/AuthenticatedRoutes.tsx` | Lazy-load `DataPengantinHub` dengan `<Suspense fallback={<LoadingState />}>`. |
| `/src/App.tsx` | Memoize `appData`, `handleBackToDashboard`, serta konstan `EMPTY_LIST` / `EMPTY_TOTALS`. |
| `/src/hooks/queries.ts` | Mengurutkan `uniqueIds` pada `useProjectTransactionsQuery` untuk stabilitas cache key. |
| `/PHASE_4_PERFORMANCE.md` | Dokumentasi hasil Tahap 4. |

---

## 4. Hasil Pengukuran & Pengujian (Sebelum vs Sesudah)

### Perbandingan Bundle Produksi (`npm run build`)

| Metrik Asset | Sebelum Tahap 4 | Sesudah Tahap 4 | Perubahan |
| --- | --- | --- | --- |
| `vendor-others-*.js` | `1,806.46 kB` (`483.88 kB` gzip) | `32.57 kB` (`11.58 kB` gzip) | **-98.2%** (`-1,773.89 kB`) |
| Peringatan chunk > 1,200 kB | Ya (1 chunk: `vendor-others`) | **0 peringatan** | **Teratasi** |
| Referensi `vendor-exceljs` di `index-*.js` | Dimuat di boot awal (via `vendor-others`) | **Tidak ada (`false`)**, dimuat on-demand saat klik export (`1,041.62 kB` / `261.72 kB` gzip) | **Tidak membebani boot awal** |
| `index-*.css` (blocking initial CSS) | `464.08 kB` (`58.17 kB` gzip) | `418.95 kB` (`51.59 kB` gzip) | **-45.13 kB** (`-9.7%`, print dipindah ke `media="print"`) |
| `ClientsPage-*.js` | `346.37 kB` (`59.34 kB` gzip) | `327.68 kB` (`54.89 kB` gzip) | **-18.69 kB** |
| `FinancePage-*.js` | `330.76 kB` (`51.36 kB` gzip) | `310.66 kB` (`46.69 kB` gzip) | **-20.10 kB** |
| Jumlah dependency `package.json` | 31 runtime + 25 dev | **17 runtime + 23 dev** | **-16 paket tidak terpakai** |

### Verifikasi Kualitas Sebelum & Sesudah

| Pemeriksaan | Sebelum Tahap 4 | Sesudah Tahap 4 |
| --- | --- | --- |
| Production build (`npm run build` / `compile_applet`) | Sukses (dengan warning chunk > 1,200 kB) | **Sukses, 0 warning chunk** |
| ESLint (`eslint . --max-warnings 0`) | Lolos (0 error, 0 warning) | **Lolos (0 error, 0 warning)** |
| Unit & integration tests (`npx vitest run`) | `41/41` file, `185/185` tes lolos | **`41/41` file, `185/185` tes lolos** |
| Circular dependencies (`src/`) | `CIRCULAR_COUNT: 0` | **`CIRCULAR_COUNT: 0`** |
| TypeScript (`npx tsc --noEmit`) | 0 error di `src/` (1 error pre-existing di `e2e.config.ts:16`) | **0 error di `src/`** (1 error pre-existing di `e2e.config.ts:16`) |

---

## 5. Risiko yang Masih Tersisa

1. **Pemuatan CSS Print Saat Mencetak Pertama Kali**: Karena `print.css` dimuat lewat `<link rel="stylesheet" media="print">`, browser tetap mengambilnya di latar belakang dengan prioritas rendah. Jika pengguna langsung menekan Print sangat cepat dalam kondisi jaringan lambat tepat setelah halaman dimuat, file `print-*.css` (`45.14 kB`) harus selesai terunduh terlebih dahulu.
2. **Error TypeScript Pre-existing di `e2e.config.ts`**: Ketidakcocokan tipe pada `e2e.config.ts(16,24)` sengaja belum disentuh pada Tahap 4 dan dijadwalkan untuk diperbaiki pada **Tahap 5 — Testing**.
3. **`pdf.worker.min.mjs` (`1,235.75 kB`) & `ClientsPage`/`FinancePage` (~310–328 kB)**: Worker PDF hanya dimuat saat penampil PDF dibuka, sementara pemecahan komponen internal di dalam halaman besar bisa dilakukan bertahap jika dibutuhkan nanti tanpa memengaruhi alur kerja saat ini.
