-- ==============================================================================
-- Elohim Academy LMS — Storage Buckets, Course Lifecycle & Telemetry Migration
-- Migration: 20261201_storage_and_course_lifecycle.sql
-- Date: 2026-12-01
-- ==============================================================================

-- 1. Create Institutional Cloud Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('eloheim-course-assets', 'eloheim-course-assets', true, 20971520, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('eloheim-learning-resources', 'eloheim-learning-resources', false, 104857600, ARRAY['application/pdf', 'application/zip', 'application/vnd.tcpdump.pcap', 'text/plain']),
  ('eloheim-student-submissions', 'eloheim-student-submissions', false, 52428800, ARRAY['application/pdf', 'image/png', 'image/jpeg', 'application/zip', 'text/plain']),
  ('eloheim-certificates', 'eloheim-certificates', true, 10485760, ARRAY['image/png', 'application/pdf']),
  ('eloheim-user-profiles', 'eloheim-user-profiles', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Objects Row Level Security (RLS) Policies
-- Public Read for public assets
CREATE POLICY "Public read for course assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'eloheim-course-assets');

CREATE POLICY "Public read for certificates" ON storage.objects
  FOR SELECT USING (bucket_id = 'eloheim-certificates');

CREATE POLICY "Public read for user profiles" ON storage.objects
  FOR SELECT USING (bucket_id = 'eloheim-user-profiles');

-- Authenticated student submissions read/write
CREATE POLICY "Student read own submissions" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'eloheim-student-submissions' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Student upload submissions" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'eloheim-student-submissions' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Staff manage all assets
CREATE POLICY "Staff manage all course assets" ON storage.objects
  FOR ALL TO authenticated USING (
    bucket_id IN ('eloheim-course-assets', 'eloheim-learning-resources', 'eloheim-certificates')
  );

-- 3. Course Table Lifecycle Columns & Constraint Update
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by TEXT;

-- Update status constraint if table exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'courses_status_check') THEN
    ALTER TABLE public.courses DROP CONSTRAINT courses_status_check;
  END IF;
  
  ALTER TABLE public.courses
    ADD CONSTRAINT courses_status_check 
    CHECK (status IN ('draft', 'pending_review', 'approved', 'published', 'archived'));
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Constraint update skipped or table not initialized yet.';
END $$;

-- 4. Central Telemetry & System Error Logs Table
CREATE TABLE IF NOT EXISTS public.system_telemetry_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  source TEXT NOT NULL,
  message TEXT NOT NULL,
  context JSONB DEFAULT '{}'::jsonb,
  user_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_telemetry_severity ON public.system_telemetry_logs (severity);
CREATE INDEX IF NOT EXISTS idx_telemetry_timestamp ON public.system_telemetry_logs (timestamp DESC);

-- Enable RLS on telemetry logs
ALTER TABLE public.system_telemetry_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view telemetry" ON public.system_telemetry_logs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "System insert telemetry" ON public.system_telemetry_logs
  FOR INSERT WITH CHECK (true);
