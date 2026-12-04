-- Add optional faction to mayor_profile and optional electoral_district to politicians
ALTER TABLE public.mayor_profile
  ADD COLUMN IF NOT EXISTS faction text;

ALTER TABLE public.politicians
  ADD COLUMN IF NOT EXISTS electoral_district text;
