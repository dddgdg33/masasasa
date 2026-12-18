-- Migration: Hero gambar halaman katalog paket publik (/katalog-paket)
-- Created: 2026-12-18
-- Purpose: Menyimpan daftar gambar hero (banner full-width) yang tampil di
--          bagian atas halaman publik /katalog-paket. Gambar berganti otomatis
--          (slideshow). Diunggah dari dashboard Katalog Paket.

BEGIN;

CREATE TABLE IF NOT EXISTS public.package_catalog_hero (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- URL publik gambar (Storage Supabase).
    image_url TEXT NOT NULL DEFAULT '',
    -- Urutan tampil gambar di slideshow.
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS package_catalog_hero_sort_order_idx
    ON public.package_catalog_hero (sort_order, created_at);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_package_catalog_hero_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_package_catalog_hero_updated_at ON public.package_catalog_hero;
CREATE TRIGGER set_package_catalog_hero_updated_at
    BEFORE UPDATE ON public.package_catalog_hero
    FOR EACH ROW EXECUTE FUNCTION public.set_package_catalog_hero_updated_at();

-- RLS: aplikasi memakai anon key, jadi pakai policy "Allow all" seperti tabel lain.
ALTER TABLE public.package_catalog_hero ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for package_catalog_hero" ON public.package_catalog_hero;
CREATE POLICY "Allow all for package_catalog_hero"
    ON public.package_catalog_hero FOR ALL
    USING (true) WITH CHECK (true);

-- Realtime
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'package_catalog_hero'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.package_catalog_hero;
    END IF;
END;
$$;

COMMIT;

NOTIFY pgrst, 'reload schema';
