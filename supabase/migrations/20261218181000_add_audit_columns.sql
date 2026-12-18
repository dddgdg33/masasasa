-- Migration: Kolom audit (created_at / updated_at) yang dibaca service
-- Created: 2026-12-18
-- Purpose: Menyelaraskan skema database dengan pembacaan service:
--          - normalizeClient membaca row.created_at & row.updated_at
--          - normalizeLead   membaca row.created_at & row.updated_at
--          - normalizeCalendarEvent memakai row.updated_at (fallback created_at)
--          Sebelumnya kolom ini tidak ada sehingga service selalu memakai
--          nilai fallback (tanggal dibuat palsu / tidak pernah diperbarui).

BEGIN;

-- Fungsi generik untuk memelihara kolom updated_at.
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. clients ---------------------------------------------------------------
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;
ALTER TABLE public.clients ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

-- Backfill: pengantin lama memakai kolom "since" sebagai tanggal masuk.
UPDATE public.clients
SET created_at = COALESCE(created_at, since, last_contact, now())
WHERE created_at IS NULL;

UPDATE public.clients
SET updated_at = COALESCE(updated_at, created_at, last_contact, now())
WHERE updated_at IS NULL;

ALTER TABLE public.clients ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.clients ALTER COLUMN updated_at SET DEFAULT now();

DROP TRIGGER IF EXISTS set_clients_updated_at ON public.clients;
CREATE TRIGGER set_clients_updated_at
    BEFORE UPDATE ON public.clients
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 2. leads -----------------------------------------------------------------
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

-- Backfill: lead lama memakai kolom "date" sebagai tanggal masuk.
UPDATE public.leads
SET created_at = COALESCE(created_at, date, now())
WHERE created_at IS NULL;

UPDATE public.leads
SET updated_at = COALESCE(updated_at, created_at, date, now())
WHERE updated_at IS NULL;

ALTER TABLE public.leads ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE public.leads ALTER COLUMN updated_at SET DEFAULT now();

DROP TRIGGER IF EXISTS set_leads_updated_at ON public.leads;
CREATE TRIGGER set_leads_updated_at
    BEFORE UPDATE ON public.leads
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 3. calendar_events -------------------------------------------------------
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

UPDATE public.calendar_events
SET updated_at = COALESCE(updated_at, created_at, now())
WHERE updated_at IS NULL;

ALTER TABLE public.calendar_events ALTER COLUMN updated_at SET DEFAULT now();

DROP TRIGGER IF EXISTS set_calendar_events_updated_at ON public.calendar_events;
CREATE TRIGGER set_calendar_events_updated_at
    BEFORE UPDATE ON public.calendar_events
    FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

COMMIT;

NOTIFY pgrst, 'reload schema';
