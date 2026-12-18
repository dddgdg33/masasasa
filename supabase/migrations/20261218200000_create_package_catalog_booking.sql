-- Migration: Pengaturan tombol "Booking Sekarang" halaman katalog paket publik
-- Created: 2026-12-18
-- Purpose: Menyimpan nomor WhatsApp admin dan pesan pembuka yang dipakai tombol
--          mengambang "Booking Sekarang" di halaman publik /katalog-paket.
--          Nomor & pesan dapat diubah dari dashboard Katalog Paket tanpa
--          mengubah kontak profil yang dipakai halaman publik lain.

BEGIN;

CREATE TABLE IF NOT EXISTS public.package_catalog_booking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Nomor WhatsApp admin (boleh ditulis 08xx, 62xx, atau dengan tanda baca).
    whatsapp_number TEXT NOT NULL DEFAULT '',
    -- Pesan pembuka yang otomatis terisi di WhatsApp.
    message TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Satu baris pengaturan: seed awal memakai nomor kontak profil bila ada.
INSERT INTO public.package_catalog_booking (whatsapp_number, message)
SELECT
    COALESCE((SELECT NULLIF(phone, '') FROM public.profiles LIMIT 1), ''),
    'Halo, saya ingin bertanya tentang paket yang tersedia.'
WHERE NOT EXISTS (SELECT 1 FROM public.package_catalog_booking);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_package_catalog_booking_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_package_catalog_booking_updated_at ON public.package_catalog_booking;
CREATE TRIGGER set_package_catalog_booking_updated_at
    BEFORE UPDATE ON public.package_catalog_booking
    FOR EACH ROW EXECUTE FUNCTION public.set_package_catalog_booking_updated_at();

-- RLS: aplikasi memakai anon key, jadi pakai policy "Allow all" seperti tabel lain.
ALTER TABLE public.package_catalog_booking ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for package_catalog_booking" ON public.package_catalog_booking;
CREATE POLICY "Allow all for package_catalog_booking"
    ON public.package_catalog_booking FOR ALL
    USING (true) WITH CHECK (true);

-- Realtime
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = 'package_catalog_booking'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.package_catalog_booking;
    END IF;
END;
$$;

COMMIT;

NOTIFY pgrst, 'reload schema';
