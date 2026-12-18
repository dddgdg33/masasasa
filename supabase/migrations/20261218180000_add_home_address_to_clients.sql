-- Migration: Tambah kolom home_address pada tabel clients
-- Created: 2026-12-18
-- Purpose: Menyimpan alamat rumah pengantin. Kolom ini dibaca oleh
--          normalizeClient (src/services/clients.ts -> row.home_address)
--          dan ditulis oleh denormalizeClient.
-- Catatan: file ini menggantikan migrasi lama bernama tidak standar
--          "tbel alamt uatma 20.sql" (nama file rusak, isi tetap sama).

BEGIN;

ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS home_address TEXT;

COMMIT;

NOTIFY pgrst, 'reload schema';
