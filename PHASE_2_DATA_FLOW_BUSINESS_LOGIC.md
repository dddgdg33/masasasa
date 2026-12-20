# TAHAP 2 — DATA FLOW & BUSINESS LOGIC

> **Status:** Selesai & terverifikasi penuh.  
> **Prinsip:** Tidak ada perubahan UI/UX, tidak ada penghapusan fitur, tidak ada perubahan logika keuangan tanpa regression test, tidak ada migrasi DB destruktif atau berbasis asumsi.

---

## 1. Masalah yang Ditemukan

1. **Monolitik `SimplifiedDataContext` (416 baris)**
   - Menggabungkan 11 dataset dari 3 domain bisnis berbeda (CRM, Keuangan, Katalog), seluruh loading/error flag, cache setter, serta 14 listener Supabase Realtime dalam satu context provider.
2. **Circular Dependency & Inversi Layer pada Modul Keuangan**
   - `ClientProfitabilityReport.tsx` mengimpor `isProductionCostCategory` yang sebenarnya tidak terpakai dari `FinanceReportsTab.tsx`, membentuk circular dependency.
   - `useFinanceCalculations.ts` (hook) mengimpor `PRODUCTION_COST_CATEGORIES` dan `isProductionCostCategory` langsung dari komponen UI `FinanceReportsTab.tsx`.
3. **Duplikasi Perhitungan Keuangan**
   - `FinanceReportsTab.tsx` menjalankan `.filter(...).reduce(...)` berulang kali langsung di JSX untuk Income, Biaya Produksi, dan Laba.
   - `useFinanceCalculations.ts` mendefinisikan `isInternalTransfer`, deduplikasi ID transaksi, dan ringkasan `income`/`expense`/`net` secara inline di dalam hook.
4. **Ketidakkonsistenan Service Layer & Filter Pencarian**
   - Sanitasi filter `.or()` sebelumnya hanya diterapkan di `leads.ts`, sementara `clients.ts` dan `transactions.ts` masih menyisipkan string pencarian mentah.
   - Logika normalisasi pagination (`[10, 20, 50]`, `safePage`, `offset`, `hasMore`) diduplikasi di `leads.ts`, `clients.ts`, dan `transactions.ts`.
   - `listTransactionsByProjectIds` menulis loop pagination manual sendiri tanpa batas pengaman `maxRows` yang bisa dipakai ulang.
5. **Risiko Ketidaksinkronan Transaksi Keuangan (Non-Atomik)**
   - `createTransaction` memiliki duplikasi blok fallback (`PGRST202`) tanpa *compensating rollback*: jika `insert` transaksi berhasil lalu `updateCardBalance` gagal, baris transaksi tertinggal dan saldo kartu tidak sinkron.
   - 3 fungsi RPC atomik (`create_transaction_with_balance_update`, `increment_card_balance`, `safe_delete_card`) belum tersedia dalam dokumentasi SQL di repo.
6. **Bug Potensial yang Teridentifikasi (Dicatat untuk Pengujian Berikutnya)**
   - Di `useFinance.ts` (`handleUpdateTransaction`), ketika `before.pocketId === updated.pocketId`, kedua penyesuaian saldo membaca `pockets.find(...)` dari closure yang sama, sehingga pembaruan nominal pada kantong yang sama berpotensi memakai nilai dasar yang usang. Perilaku ini belum diubah di Tahap 2 agar tetap mematuhi aturan tidak mengubah logika keuangan tanpa regression test khusus pada alur update kantong.

---

## 2. Solusi yang Diterapkan

1. **Regression Tests Keuangan Terlebih Dahulu**
   - Menambahkan unit test `src/features/finance/utils/financeCalculations.test.ts` (5 tes) untuk kategori biaya produksi, deteksi transfer internal, deduplikasi transaksi, ringkasan `income/expense/net`, dan ringkasan biaya produksi klien.
   - Menambahkan regression test hook `src/features/finance/hooks/useFinanceCalculations.test.ts` (1 tes) yang memverifikasi deduplikasi transaksi, pengecualian transfer internal dari arus kas, perhitungan profitabilitas proyek, biaya transport, dan `cardStats`.
2. **Pemisahan Konstanta & Helper Murni Keuangan**
   - Memindahkan `PRODUCTION_COST_CATEGORIES` dan `isProductionCostCategory` ke `src/features/finance/constants/productionCost.ts` (tetap di-re-export dari `FinanceReportsTab.tsx` demi kompatibilitas mundur).
   - Memindahkan `isInternalTransfer`, `dedupeTransactionsById`, `summarizeTransactions`, dan `summarizeClientProduction` ke `src/features/finance/utils/financeCalculations.ts`.
   - Menghapus impor melingkar yang tidak terpakai di `ClientProfitabilityReport.tsx` → **circular dependency turun dari `1` menjadi `0`**.
   - Mememoisasi `summarizeClientProduction` sekali di `FinanceReportsTab.tsx` (mengganti 4 panggilan `.filter().reduce()` di JSX).
   - Mengarahkan `useFinanceCalculations.ts` untuk memakai modul konstanta & helper murni (menghapus inversi dependensi hook-ke-komponen).
3. **Konsistensi Service Layer, Sanitasi Filter & Pagination**
   - Menambahkan `src/services/utils/queryHelpers.ts` berisi `escapePostgrestOrTerm`, `normalizePagination`, `hasMorePages`, dan `fetchAllPages` (disertai unit test `queryHelpers.test.ts`).
   - Menerapkan `queryHelpers.ts` secara seragam di `leads.ts` (dengan re-export `escapePostgrestOrTerm`), `clients.ts`, dan `transactions.ts`.
   - Menambahkan `listAllTransactions(maxRows = 5000)` berbasis `fetchAllPages` agar laporan/ekspor tidak terpotong diam-diam di batas 100 baris.
4. **Pengamanan Transaksi Keuangan (Atomic-First + Compensating Rollback)**
   - Menghapus duplikasi fallback `PGRST202` di `src/services/transactions.ts` menjadi satu helper `insertWithCompensatingRollback`.
   - Jika RPC atomik tidak ditemukan (`PGRST202`) dan `updateCardBalance` gagal setelah `insert`, baris transaksi yang baru dibuat langsung dihapus kembali agar buku besar dan saldo kartu tidak menyimpang diam-diam.
   - Menambahkan unit test `src/services/__tests__/transactions.test.ts` yang memverifikasi jalur RPC atomik dan jalur compensating rollback.
   - Menyediakan skrip referensi SQL idempoten (non-otomatis) di `supabase/sql_reference/atomic_finance_rpcs.sql` untuk ditinjau dan diterapkan pemilik proyek setelah memverifikasi skema live.
5. **Pemecahan `SimplifiedDataContext` Berdasarkan Domain Bisnis**
   - `src/contexts/domainCache.ts`: helper `makeCacheSetter` dan hook `useRealtimeSync`.
   - `src/contexts/CrmDataContext.tsx`: domain CRM (`clients`, `projects`, `leads`, `calendarEvents`).
   - `src/contexts/FinanceDataContext.tsx`: domain Keuangan (`transactions`, `cards`, `pockets`, `totals`).
   - `src/contexts/CatalogDataContext.tsx`: domain Katalog (`packages`, `addOns`, `clientFeedback`).
   - `src/contexts/SimplifiedDataContext.tsx`: dijadikan facade tipis yang menggabungkan ketiga provider domain dan mempertahankan kontrak `useSimplifiedData()` 100% kompatibel.

---

## 3. Daftar File yang Diubah / Ditambahkan

| Status | File | Alasan |
|---|---|---|
| Ditambahkan | `src/features/finance/constants/productionCost.ts` | Memindahkan konstanta & matcher biaya produksi keluar dari komponen UI |
| Ditambahkan | `src/features/finance/utils/financeCalculations.ts` | Helper murni tunggal (dedupe, internal transfer, summary single-pass) |
| Ditambahkan | `src/features/finance/utils/financeCalculations.test.ts` | Unit/regression test helper kalkulasi keuangan |
| Ditambahkan | `src/features/finance/hooks/useFinanceCalculations.test.ts` | Regression test hook `useFinanceCalculations` |
| Diubah | `src/features/finance/components/ClientProfitabilityReport.tsx` | Menghapus impor tak terpakai yang memicu circular dependency |
| Diubah | `src/features/finance/components/FinanceReportsTab.tsx` | Re-export konstanta biaya produksi & memoize `summarizeClientProduction` |
| Diubah | `src/features/finance/hooks/useFinanceCalculations.ts` | Memakai constants/utils murni (hilangkan inversi layer & duplikasi) |
| Ditambahkan | `src/services/utils/queryHelpers.ts` | Helper bersama escaping PostgREST, pagination, dan `fetchAllPages` |
| Ditambahkan | `src/services/utils/queryHelpers.test.ts` | Unit test helper service layer |
| Diubah | `src/services/leads.ts` | Memakai `queryHelpers.ts` (re-export `escapePostgrestOrTerm`) |
| Diubah | `src/services/clients.ts` | Escaping filter `.or()` & normalisasi pagination seragam |
| Diubah | `src/services/transactions.ts` | Atomic-first + compensating rollback, `listAllTransactions`, `queryHelpers.ts` |
| Ditambahkan | `src/services/__tests__/transactions.test.ts` | Unit test jalur RPC atomik & rollback kompensasi |
| Ditambahkan | `supabase/sql_reference/atomic_finance_rpcs.sql` | Referensi SQL RPC atomik (tidak dijalankan otomatis) |
| Ditambahkan | `src/contexts/domainCache.ts` | Ekstraksi `makeCacheSetter` & `useRealtimeSync` |
| Ditambahkan | `src/contexts/CrmDataContext.tsx` | Context domain CRM |
| Ditambahkan | `src/contexts/FinanceDataContext.tsx` | Context domain Keuangan |
| Ditambahkan | `src/contexts/CatalogDataContext.tsx` | Context domain Katalog |
| Diubah | `src/contexts/SimplifiedDataContext.tsx` | Facade kompatibel yang menggabungkan 3 domain provider |
| Ditambahkan | `PHASE_2_DATA_FLOW_BUSINESS_LOGIC.md` | Dokumentasi lengkap hasil Tahap 2 |

---

## 4. Hasil Pengujian Sebelum & Sesudah

| Pemeriksaan | Sebelum Tahap 2 (Akhir Tahap 1) | Sesudah Tahap 2 |
|---|---|---|
| `npm test -- --run` | `37/37` file, `174/174` lulus | **`41/41` file, `185/185` lulus** |
| Circular dependencies (`src/`) | `1` cycle (`ClientProfitabilityReport <-> FinanceReportsTab`) | **`0` cycle** |
| `lint_applet` (`eslint . --max-warnings 0`) | Lulus (`0` error, `0` warnings) | **Lulus (`0` error, `0` warnings)** |
| `compile_applet` (production build) | Berhasil | **Berhasil** |
| `npx tsc --noEmit` | `0` error di `src/`; `1` error lama di `e2e.config.ts:16` | **`0` error di `src/`; `1` error lama di `e2e.config.ts:16`** |

---

## 5. Risiko yang Masih Tersisa

1. **Deployment RPC Atomik di Database Live**: Sampai `atomic_finance_rpcs.sql` diverifikasi terhadap schema live dan diterapkan, transaksi yang melibatkan kartu masih berjalan lewat jalur compensating rollback (aman terhadap kegagalan saldo tunggal, tetapi belum sepenuhnya bebas race condition lintas sesi seperti transaksi PostgreSQL `FOR UPDATE`).
2. **Pembaruan Nominal di Kantong yang Sama (`useFinance.ts`)**: Perlu dibuatkan regression test khusus sebelum memperbaiki pembacaan stale `pockets.find(...)` saat `before.pocketId === updated.pocketId`.
3. **Adopsi Bertahap Context Domain di `App.tsx` / Halaman Fitur**: `SimplifiedDataContext` sudah dipecah ke `CrmDataContext`, `FinanceDataContext`, dan `CatalogDataContext`, tetapi `App.tsx` masih membaca facade `useSimplifiedData()`. Pemindahan konsumen agar berlangganan selektif ke masing-masing domain context akan dilakukan di **Tahap 3 — Frontend Architecture** & **Tahap 4 — Performance**.
4. **Pagination Global `DEFAULT_LIMIT = 100` pada `queries.ts`**: `listAllTransactions()` sudah tersedia, tetapi migrasi seluruh dashboard/laporan besar ke query terpaginasi penuh atau agregasi RPC server-side tetap perlu diuji terhadap volume data live.
