-- Migration: Package order flow (Alur Pemesanan)
-- Created: 2026-12-18
-- Purpose: Konten global "Alur Pemesanan" yang tampil di halaman publik
-- /katalog-paket. Setiap baris adalah satu langkah pemesanan dengan deskripsi
-- singkat dan (opsional) penjelasan rinci yang selalu ditampilkan.

BEGIN;

CREATE TABLE IF NOT EXISTS public.package_order_flow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Urutan langkah saat ditampilkan (01, 02, ...)
    step_order INTEGER NOT NULL DEFAULT 0,
    -- Judul langkah, mis. "Pilih paket & bayar DP 50%."
    title TEXT NOT NULL DEFAULT '',
    -- Ringkasan singkat langkah
    description TEXT NOT NULL DEFAULT '',
    -- Judul blok penjelasan rinci (opsional), mis. "Payment Flow"
    detail_title TEXT NOT NULL DEFAULT '',
    -- Penjelasan rinci (opsional). Pisahkan dengan baris baru antar paragraf.
    detail TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS package_order_flow_step_order_idx
    ON public.package_order_flow (step_order, created_at);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_package_order_flow_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_package_order_flow_updated_at ON public.package_order_flow;
CREATE TRIGGER set_package_order_flow_updated_at
    BEFORE UPDATE ON public.package_order_flow
    FOR EACH ROW EXECUTE FUNCTION public.set_package_order_flow_updated_at();

-- RLS: aplikasi memakai anon key, jadi pakai policy "Allow all" seperti tabel lain.
ALTER TABLE public.package_order_flow ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for package_order_flow" ON public.package_order_flow;
CREATE POLICY "Allow all for package_order_flow"
    ON public.package_order_flow FOR ALL
    USING (true) WITH CHECK (true);

-- Realtime
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'package_order_flow'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.package_order_flow;
    END IF;
END;
$$;

COMMIT;

NOTIFY pgrst, 'reload schema';
