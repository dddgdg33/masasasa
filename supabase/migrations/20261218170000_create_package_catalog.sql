-- Migration: Package catalog table
-- Created: 2026-12-18
-- Purpose: Dedicated table for the public package catalog page and its admin
-- manager. It holds the "card" presentation of a package (card title, duration,
-- description, multiple card images) plus the numbered "Isi paket" and
-- "SOP kerja" lists shown on each catalog card.

BEGIN;

CREATE TABLE IF NOT EXISTS public.package_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Nama paket, mis. "PRE-WEDDING PHOTO · HALF DAY"
    name TEXT NOT NULL,
    -- Judul kartu yang tampil di halaman katalog, mis. "Half Day Session"
    card_title TEXT NOT NULL DEFAULT '',
    -- Kategori, mis. "Pre-Wedding Photography"
    category TEXT NOT NULL DEFAULT '',
    -- Durasi bebas teks, mis. "Max. 6 hours"
    duration TEXT NOT NULL DEFAULT '',
    price NUMERIC NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    -- Gambar kartu (maks. 5): array URL gambar
    card_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- Isi paket: array string (ditampilkan bernomor 01, 02, ...)
    package_contents JSONB NOT NULL DEFAULT '[]'::jsonb,
    -- SOP kerja: array string (ditampilkan bernomor 01, 02, ...)
    work_sop JSONB NOT NULL DEFAULT '[]'::jsonb,
    region TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    -- Opsional: tautan ke baris asal di tabel packages
    source_package_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS package_catalog_sort_order_idx
    ON public.package_catalog (sort_order, created_at);
CREATE INDEX IF NOT EXISTS package_catalog_region_idx
    ON public.package_catalog (region);
CREATE INDEX IF NOT EXISTS package_catalog_published_idx
    ON public.package_catalog (is_published);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_package_catalog_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_package_catalog_updated_at ON public.package_catalog;
CREATE TRIGGER set_package_catalog_updated_at
    BEFORE UPDATE ON public.package_catalog
    FOR EACH ROW EXECUTE FUNCTION public.set_package_catalog_updated_at();

-- RLS: aplikasi memakai anon key, jadi pakai policy "Allow all" seperti tabel lain.
ALTER TABLE public.package_catalog ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for package_catalog" ON public.package_catalog;
CREATE POLICY "Allow all for package_catalog"
    ON public.package_catalog FOR ALL
    USING (true) WITH CHECK (true);

-- Realtime
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'package_catalog'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.package_catalog;
    END IF;
END;
$$;

COMMIT;

NOTIFY pgrst, 'reload schema';
