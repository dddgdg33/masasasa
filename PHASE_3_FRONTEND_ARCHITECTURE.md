# TAHAP 3 — FRONTEND ARCHITECTURE

Dokumen ini mencatat seluruh temuan, perbaikan, perubahan file, hasil pengujian, serta risiko tersisa pada **Tahap 3 (Frontend Architecture)** tanpa mengubah UI/UX, menghapus fitur, atau mengubah business logic keuangan.

## 1. Masalah yang Ditemukan

1. **Fragmentasi Direktori UI Primitives**: `src/components/ui/` hanya berisi satu file (`MobileProgressiveDisclosure.tsx`) yang diimpor oleh 17 file, sementara 28 UI primitives lainnya berada di `src/shared/ui/`.
2. **God Files berukuran besar (>2.600 baris)**:
   - `src/features/projects/components/CalendarView.tsx` (2.695 baris) menampung 12 komponen internal dalam satu file (`ClientAvatar`, `CalendarSidebar`, `CalendarHeader`, `YearView`, `ClientView`, `EventPanel`, dan lain-lain).
   - `src/pages/leads/LeadsPage.tsx` (2.610 baris) menampung form dan modal besar (`LeadForm`, `ConvertLeadForm`, `ShareMessageModal`) bersama logika utama halaman.
3. **Penggunaan `any` tinggi pada layanan & utilitas inti** (total awal pada `src/` non-test: **502 kemunculan** kata `any`):
   - `src/services/projects.ts`: 55 `any`
   - `src/services/profile.ts`: 22 `any`
   - `src/features/public/utils/publicDraftStore.ts`: 9 `any`
4. **Ketergantungan sirkular**: dijaga tetap `0` setelah pemisahan modul (sebelumnya sudah `0` di akhir Tahap 2).

## 2. Solusi yang Diterapkan

### A. Konsolidasi UI Primitives (Zero Breaking Changes)
- Memindahkan implementasi kanonik `MobileProgressiveDisclosure.tsx` ke `src/shared/ui/MobileProgressiveDisclosure.tsx`.
- Menyisakan *compatibility re-export shim* di `src/components/ui/MobileProgressiveDisclosure.tsx` agar seluruh 17 import lama tetap berjalan tanpa churn besar.
- Memperbarui import di `CalendarView.tsx` dan `LeadsPage.tsx` agar langsung mengarah ke `src/shared/ui/MobileProgressiveDisclosure`.

### B. Pemisahan God Files Secara Bertahap
1. **`CalendarView.tsx` (2.695 → 1.651 baris, -1.044 baris / -38,7%)** — mengekstrak sub-komponen ke `src/features/projects/components/calendar/`:
   - `ClientAvatar.tsx`
   - `CalendarSidebar.tsx`
   - `CalendarHeader.tsx` (termasuk type `CalendarViewMode` menggantikan cast `as any`)
   - `YearView.tsx`
   - `ClientView.tsx`
   - `EventPanel.tsx` (dengan `CalendarEventFormState` bertipe kuat menggantikan `eventForm: any`)
2. **`LeadsPage.tsx` (2.610 → 1.942 baris, -668 baris / -25,6%)** — mengekstrak sub-komponen ke `src/pages/leads/components/`:
   - `LeadForm.tsx` (dengan `LeadFormValues` bertipe kuat)
   - `ConvertLeadForm.tsx` (dengan `ConvertLeadFormValues` bertipe kuat)
   - `ShareMessageModal.tsx`

### C. Pengurangan `any` di Service & Utility Inti
1. **`src/features/public/utils/publicDraftStore.ts`** (`9 → 0 any`): mengganti `Record<string, any>` menjadi `Record<string, unknown>` dan constraint generik `T extends object` agar tetap kompatibel dengan interface tanpa index signature.
2. **`src/services/profile.ts`** (`22 → 1 any` dalam komentar): menambahkan `ProfileRow`, `ProfilePublicPageConfig`, mengetik `asJsonObject`, `getTemplateEnvelope`, `fromRow`, `toRow`, `normalizeProfileRow`, `buildProfilePatch`, `isSameProfileValue`, serta `upsertProfile` (termasuk default `template: existingConfig.template || 'classic'` saat merge `publicPageConfig`).
3. **`src/services/projects.ts`** (`55 → 1 any` dalam komentar): menambahkan `ProjectRow`, memperluas parameter `createProject` ke `CreateProjectInput & Partial<UpdateProjectInput>`, mengetik relation query `add_ons` dengan aman terhadap bentuk array/objek PostgREST, mengetik `validateProjectData`, dan menambahkan `SanitizableProjectInput` pada `sanitizeProjectData` agar `customCosts` tetap menerima `string | number` dari form lalu dinormalisasi ke `number`.

## 3. Daftar File yang Diubah & Ditambahkan

### File Baru
- `src/shared/ui/MobileProgressiveDisclosure.tsx`
- `src/features/projects/components/calendar/ClientAvatar.tsx`
- `src/features/projects/components/calendar/CalendarSidebar.tsx`
- `src/features/projects/components/calendar/CalendarHeader.tsx`
- `src/features/projects/components/calendar/YearView.tsx`
- `src/features/projects/components/calendar/ClientView.tsx`
- `src/features/projects/components/calendar/EventPanel.tsx`
- `src/pages/leads/components/LeadForm.tsx`
- `src/pages/leads/components/ConvertLeadForm.tsx`
- `src/pages/leads/components/ShareMessageModal.tsx`
- `PHASE_3_FRONTEND_ARCHITECTURE.md`

### File Diubah
- `src/components/ui/MobileProgressiveDisclosure.tsx` (re-export shim)
- `src/features/projects/components/CalendarView.tsx`
- `src/pages/leads/LeadsPage.tsx`
- `src/features/public/utils/publicDraftStore.ts`
- `src/services/profile.ts`
- `src/services/projects.ts`

## 4. Hasil Pengujian & Metrik Sebelum vs Sesudah

| Metrik / Pemeriksaan | Sebelum Tahap 3 | Sesudah Tahap 3 |
| --- | --- | --- |
| `CalendarView.tsx` | 2.695 baris (9 `any`) | **1.651 baris** (7 `any`) |
| `LeadsPage.tsx` | 2.610 baris (10 `any`) | **1.942 baris** (6 `any`) |
| `src/services/projects.ts` | 711 baris (55 `any`) | 731 baris (**1 `any`** di komentar) |
| `src/services/profile.ts` | 402 baris (22 `any`) | 456 baris (**1 `any`** di komentar) |
| `src/features/public/utils/publicDraftStore.ts` | 153 baris (9 `any`) | 156 baris (**0 `any`**) |
| Total `any` (`src/` non-test) | 502 | **425** (-77 / -15,3%) |
| Circular dependencies (`src/`) | 0 | **0** |
| Unit tests (`npm test -- --run`) | 41/41 file, 185/185 lulus | **41/41 file, 185/185 lulus** |
| ESLint (`eslint . --max-warnings 0`) | Lulus (0 error, 0 warning) | **Lulus (0 error, 0 warning)** |
| Production build (`compile_applet`) | Lulus | **Lulus** |
| TypeScript (`npx tsc --noEmit`) | 0 error di `src/` (1 pre-existing di `e2e.config.ts:16`) | **0 error di `src/`** (1 pre-existing di `e2e.config.ts:16`) |

*Catatan: Hitungan `any` menggunakan regex `\bany\b` pada seluruh file `.ts/.tsx` non-test di `src/` sehingga termasuk kemunculan kata `any` di komentar.*

## 5. Risiko yang Masih Tersisa & Rekomendasi Lanjutan

1. **Sisa God Files besar**: `ClientKPI.tsx` (2.452 baris), `PublicPackages.tsx` (1.833 baris), `Packages.tsx` (1.731 baris), `PublicBookingForm.tsx` (1.551 baris), serta bagian tampilan `MonthView`/`WeekView`/`DayView`/`AgendaView` di `CalendarView.tsx` masih dapat diekstrak secara bertahap di iterasi berikutnya.
2. **Sisa penggunaan `any` (425)**: fokus terbesar berikutnya berada pada `useProjectForm.ts` (31), `PackageModal.tsx` (28), `useProjectEditMode.ts` (22), dan `SettingsPage.tsx` (20).
3. **Import lama `components/ui/MobileProgressiveDisclosure`**: 15 file lain masih memakai jalur kompatibilitas shim; aman dimigrasikan perlahan ke `shared/ui/MobileProgressiveDisclosure`.
4. **Error pre-existing `e2e.config.ts:16`**: sengaja tidak disentuh pada Tahap 3 karena masuk cakupan **Tahap 5 — Testing**.
5. **Pembersihan dependency tidak terpakai & optimasi bundle/CSS**: sengaja ditunda ke **Tahap 4 — Performance**.
6. **Bug minor `useFinance.ts` (catatan dari Tahap 2)**: pembacaan `pockets.find(...)` dua kali saat `before.pocketId === updated.pocketId` belum diubah karena menunggu regression test khusus.

---

## 6. Lanjutan Tahap 3 (Pass 2 — Pemecahan God Files Tersisa)

Pada iterasi lanjutan ini, seluruh 8 God Files terbesar di aplikasi dipecah secara bertahap menjadi hooks domain, komponen tampilan terfokus, dan utilitas khusus tanpa mengubah UI/UX, fitur, maupun business logic keuangan.

### Ringkasan File yang Dipecah (Sebelum vs Sesudah Pass 2)

| File Target | Sebelum | Sesudah | Modul yang Diekstrak |
| --- | --- | --- | --- |
| `src/features/clients/components/ClientKPI.tsx` | 2.453 baris | **515 baris** (-79%) | `kpi/kpiTypes.ts`, `kpi/clientKpiPdf.ts`, `kpi/useClientKpiMetrics.ts`, `kpi/KpiSharedBadges.tsx`, `kpi/KpiRecentClientsSection.tsx`, `kpi/KpiSatisfactionSection.tsx`, `kpi/KpiPackageReportTab.tsx`, `kpi/KpiLeadsReportTab.tsx`, `kpi/KpiClientTypeTab.tsx`, `kpi/KpiCityReportTab.tsx`, `kpi/KpiModals.tsx` |
| `src/features/projects/components/CalendarView.tsx` | 1.651 baris | **817 baris** (-51%) | `calendar/MonthView.tsx`, `calendar/WeekView.tsx`, `calendar/DayView.tsx`, `calendar/AgendaView.tsx`, `calendar/CalendarModals.tsx`, `calendar/CalendarTooltipAndSkeleton.tsx`, serta `utils/calendarIcs.ts` |
| `src/features/packages/Packages.tsx` | 1.732 baris | **684 baris** (-61%) | `hooks/usePackagesCatalog.ts`, `components/PackageCatalogHeader.tsx`, `components/PackageCatalogCards.tsx`, `components/PackageCatalogTable.tsx`, `components/CatalogAddOnCard.tsx`, `components/DuplicateAddOnModal.tsx`, `components/DuplicatePackageModal.tsx` |
| `src/features/public/components/PublicPackages.tsx` | 1.834 baris | **232 baris** (-87%) | `hooks/usePublicPackagesBooking.ts`, `packages/PublicPackagesStyles.tsx`, `packages/PublicPackageCatalogGrid.tsx`, `packages/PublicPackagesInfoSection.tsx`, `packages/PublicPackageBookingModal.tsx`, `packages/PublicVendorContactFooter.tsx` |
| `src/pages/leads/LeadsPage.tsx` | 1.942 baris | **294 baris** (-85%) | Menyambungkan `hooks/useLeadsManager.ts` beserta komponen `LeadsStatsSection.tsx`, `LeadsFilterBar.tsx`, `LeadsKanbanBoard.tsx`, `LeadsTableView.tsx`, `LeadsModals.tsx` (`LeadsAuxiliaryModals`), serta mengetik `ConvertLeadForm.tsx` |
| `src/features/public/components/PublicBookingForm.tsx` | 1.552 baris | **316 baris** (-80%) | `hooks/usePublicBookingForm.ts`, `booking/PublicBookingStyles.tsx`, `booking/PublicBookingSuccess.tsx`, `booking/PublicBookingPackageSection.tsx`, `booking/PublicBookingPaymentSection.tsx` |
| `src/features/clients/components/ClientDetailModal.tsx` | 1.487 baris | **232 baris** (-84%) | `hooks/useClientDetailModal.ts`, `detail/ClientDetailHeroHeader.tsx`, `detail/ClientDetailInvoiceTab.tsx`, `detail/ClientDetailTransactionForms.tsx`, `detail/ClientDetailLedgerTable.tsx`, `detail/ClientDetailPaymentsTab.tsx` |
| `src/pages/settings/SettingsPage.tsx` | 1.428 baris | **191 baris** (-87%) | `hooks/useSettingsManager.ts`, `components/TemplateEditor.tsx`, `components/ProfileSettingsTab.tsx`, `components/CategoriesSettingsTab.tsx`, `components/UserManagementTab.tsx`, `components/UserModals.tsx` |

### Metrik Keseluruhan Setelah Pass 2

- **Ukuran maksimal file komponen/halaman di `src/`**: tidak ada lagi file `> 1.410` baris (`GalleryUpload.tsx` 1.408 baris dan `ClientPortal.tsx` 1.340 baris menjadi kandidat lanjutan bila diperlukan).
- **Total penggunaan `any` di `src/` non-test**: turun dari `425` menjadi **345** (-80 / -18,8% tambahan, atau -31,3% dibanding awal Tahap 3 yang berjumlah `502`).
- **Unit & component tests (`npx vitest run`)**: **41/41 file, 185/185 test lulus**.
- **ESLint per domain & global**: 0 error, 0 warning.
- **TypeScript (`npx tsc --noEmit`)**: **0 error di `src/`** (tersisa 1 error pre-existing pada `e2e.config.ts:16` yang masuk cakupan Tahap 5).
- **Production build**: lulus tanpa error.

---

## 7. Lanjutan Tahap 3 (Pass 3 — `GalleryUpload`, `ClientPortal`, `src/pages/*`, & Modularisasi `src/index.css`)

Pada iterasi ini dilakukan pembersihan kode mati/import tak terpakai, pengurangan cast `any`, pemisahan hook & sub-komponen halaman pada seluruh folder `src/pages/`, serta pemecahan stylesheet global `src/index.css`.

### Ringkasan Perubahan Pass 3

| File Target | Sebelum | Sesudah | Modul yang Diekstrak / Perbaikan |
| --- | --- | --- | --- |
| `src/features/public/components/GalleryUpload.tsx` | 1.409 baris | **~170 baris** | `hooks/useGalleryUploadManager.ts`, `gallery/GalleryDraftImagePicker.tsx`, `gallery/GalleryCard.tsx`, `gallery/GalleryFormModals.tsx`, `gallery/GalleryBatchUploadModal.tsx` |
| `src/features/clients/components/ClientPortal.tsx` | 1.341 baris | **~165 baris** | `hooks/useClientPortal.ts`, `utils/portalUtils.ts`, `portal/*Tab.tsx`, `portal/PortalDocumentViewerModal.tsx` |
| `src/pages/admin/VendorProfilePage.tsx` | 1.258 baris | **180 baris** | `hooks/useVendorProfileManager.ts`, `components/PortfolioCategoryField.tsx`, `EditPortfolioModal.tsx`, `CreatePortfolioModal.tsx`, `VendorHeroAndBannerSection.tsx`, `VendorVideosSection.tsx`, `VendorPartnersAndFaqSection.tsx`, `VendorPortfolioGridSection.tsx` |
| `src/pages/clients/ClientsPage.tsx` | 1.094 baris | **655 baris** | `features/clients/utils/clientReportPdfInput.ts`, `features/clients/hooks/useClientsPageViews.ts`, `features/clients/components/ClientAnalyticsView.tsx`, tipe `vendorSignature` di `services/transactions.ts` |
| `src/pages/booking/BookingPage.tsx` | 1.043 baris | **270 baris** | `hooks/useBookingManager.ts`, `components/BookingChart.tsx`, `WhatsappTemplateModal.tsx`, `BookingFilterBar.tsx`, `BookingListPanel.tsx`, `BookingAnalyticsTab.tsx` |
| `src/pages/dashboard/DashboardPage.tsx` | 953 baris | **307 baris** | `components/IncomeChartWidget.tsx`, `OperationalWidgets.tsx`, `CrmAnalyticsWidgets.tsx`, `DashboardDetailModals.tsx`; hapus blok modal duplikat unreachable |
| `src/pages/projects/ProjectsPage.tsx` | 765 baris | **367 baris** | `hooks/useProjectsPageManager.ts`, `components/ProjectsFilterBar.tsx`; hapus import mati & cast `as any` |
| `src/pages/finance/FinancePage.tsx` | 627 baris | **445 baris** | `features/finance/utils/financeReportPdfInput.ts`; hapus import tak terpakai |
| `src/pages/finance/InvoicePage.tsx` | 547 baris | **198 baris** | `hooks/useInvoicePageManager.ts`, `components/InvoiceModals.tsx`, dukungan `invoiceSignature?: string \| null` di `services/projects.ts` |
| `src/pages/public/VendorPublicProfile.tsx` | 646 baris | **73 baris** | `hooks/useVendorPublicProfile.ts`, `utils/publicProfileHelpers.tsx`, `components/VendorPublicNav.tsx`, `VendorHeroSection.tsx`, `VendorPortfolioSection.tsx`, `VendorExtraSections.tsx` |
| `src/pages/public/PortfolioDetailPage.tsx` | 307 baris | **274 baris** | `components/PortfolioLightboxModal.tsx`, reuse `getEmbedVideoUrl` & `publicProfileHelpers.tsx` |
| `src/pages/home/Homepage.tsx` | 285 baris | **284 baris** | Hapus import `CheckIcon` tak terpakai |
| `src/pages/pengantin/DataPengantinHub.tsx` | 79 baris | **91 baris** | Ganti `appData: any` menjadi tipe eksplisit |
| `src/index.css` | 2.745 baris | **8 baris** | `src/styles/theme-variables.css`, `tables-and-forms.css`, `buttons-and-badges.css`, `feature-widgets.css`, `mobile-compact.css` (urutan cascade identik) |

### Verifikasi Pass 3

- **ESLint (`npx eslint src --max-warnings 0`)**: 0 error, 0 warning.
- **Unit & component tests (`npx vitest run`)**: 41/41 file, 185/185 test lulus.
- **TypeScript (`npx tsc --noEmit`)**: 0 error di `src/` (tersisa 1 error pre-existing di `e2e.config.ts:16` yang ditangani pada Tahap 5).
- **Production build (`compile_applet` + `lint_applet`)**: lulus tanpa error.
