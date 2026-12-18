-- Migration: Remove leftover mock profile row
-- Created: 2026-12-18
-- Purpose: public.profiles is single-tenant (one business). 02_seed.sql inserted a
-- mock profile (admin_user_id '11111111-...', email 'atter@admin.com') alongside the
-- real business profile, leaving two rows. getProfile()/getPublicProfile() read the
-- table with `SELECT * LIMIT 1` and no ORDER BY, so they could return either row.
-- The result was intermittent: settings (e.g. category CRUD on Pengaturan) were
-- written to one row but read back from the other, so saved changes appeared to reset.

DELETE FROM public.profiles
WHERE admin_user_id = '11111111-1111-1111-1111-111111111111'
   OR email = 'atter@admin.com';

NOTIFY pgrst, 'reload schema';
