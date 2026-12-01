-- Elohim Academy LMS — Production PostgreSQL + Supabase Schema
-- Safe & Idempotent (CREATE TABLE IF NOT EXISTS / CREATE POLICY checks)
-- Preserves clean separation between public metadata, private user study notes,
-- server-verified payments (AzamPay / manual), and verifiable public certificates.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. User Profiles & Role Claims
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid UUID UNIQUE,
  student_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Courses, Modules, Lessons & Student Private Study Notes
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  access_type TEXT NOT NULL DEFAULT 'free' CHECK (access_type IN ('free', 'paid', 'admin_assigned', 'restricted')),
  price_tzs NUMERIC(12, 2) NOT NULL DEFAULT 0,
  estimated_duration TEXT,
  language TEXT DEFAULT 'English',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'pending_review', 'approved', 'published', 'archived')),
  certificate_eligible BOOLEAN NOT NULL DEFAULT TRUE,
  instructor_name TEXT,
  cover_image_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_modules (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 1,
  duration_hours NUMERIC(5, 2) DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS public.course_lessons (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'reading',
  duration_minutes INTEGER NOT NULL DEFAULT 15,
  content_markdown TEXT,
  video_url TEXT,
  drive_file_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.lesson_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  note_text TEXT NOT NULL DEFAULT '',
  is_bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, course_id, lesson_id)
);

-- 3. Enrollments, Module Progress, Lab Progress & Exam Attempts
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dropped')),
  progress_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.module_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  completed_lesson_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  quiz_passed BOOLEAN NOT NULL DEFAULT FALSE,
  quiz_score INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, course_id, module_id)
);

CREATE TABLE IF NOT EXISTS public.lab_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  lab_id INTEGER NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  score INTEGER DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE (student_id, course_id, lab_id)
);

-- 4. Payments (AzamPay + Manual Verification), Idempotent Webhooks & Access Grants
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id TEXT UNIQUE NOT NULL,
  payment_reference TEXT UNIQUE NOT NULL,
  enrollment_reference TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT,
  student_email TEXT,
  student_phone TEXT,
  course_id TEXT NOT NULL,
  course_title TEXT,
  amount_tzs NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'TZS',
  payment_method TEXT NOT NULL,
  gateway_provider TEXT DEFAULT 'manual',
  azampay_sub_provider TEXT,
  provider_transaction_id TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUCCESSFUL', 'FAILED', 'CANCELLED', 'REFUNDED', 'manually_verified')),
  verified_at TIMESTAMPTZ,
  verified_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.processed_webhooks (
  event_key TEXT PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.access_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  grant_type TEXT NOT NULL CHECK (grant_type IN ('payment', 'manual_complimentary', 'scholarship', 'special_enrollment')),
  granted_by TEXT NOT NULL,
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  notes TEXT,
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id TEXT NOT NULL,
  admin_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_student_id TEXT,
  target_course_id TEXT,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Official Certificates Registry
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id TEXT UNIQUE NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  course_id TEXT NOT NULL,
  course_title TEXT NOT NULL,
  score INTEGER NOT NULL,
  completion_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
  verification_url TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Managed Standalone Resources (Flashcards, Tools Directory, Playground Exercises & Brand Config)
CREATE TABLE IF NOT EXISTS public.flashcards (
  id TEXT PRIMARY KEY,
  domain TEXT NOT NULL CHECK (domain IN ('networking', 'cybersecurity', 'programming')),
  term TEXT NOT NULL,
  definition TEXT NOT NULL,
  example TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tools_resources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('networking', 'cybersecurity', 'programming')),
  vendor TEXT NOT NULL,
  summary TEXT NOT NULL,
  official_url TEXT NOT NULL,
  license_type TEXT NOT NULL,
  platforms JSONB NOT NULL DEFAULT '[]'::jsonb,
  usage_tip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.playground_exercises (
  id TEXT PRIMARY KEY,
  language TEXT NOT NULL CHECK (language IN ('python', 'java', 'c', 'cpp', 'javascript', 'php')),
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  description TEXT NOT NULL,
  starter_code TEXT NOT NULL,
  test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.brand_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  academy_name TEXT NOT NULL DEFAULT 'Elohim Academy',
  tagline TEXT NOT NULL DEFAULT 'Empowering Minds. Building Skills. Transforming Futures.',
  founder_name TEXT NOT NULL DEFAULT 'Dr. S. K. Elohim',
  founder_designation TEXT NOT NULL DEFAULT 'Founder & Principal',
  logo_url TEXT,
  signature_image_url TEXT,
  is_authentic_signature_supplied BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_payments_student_course ON public.payments(student_id, course_id);
CREATE INDEX IF NOT EXISTS idx_access_grants_student ON public.access_grants(student_id, status);
CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.certificates(certificate_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Catalog & Public Certificate Verification)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'public_read_published_courses' AND tablename = 'courses') THEN
    CREATE POLICY public_read_published_courses ON public.courses FOR SELECT USING (status = 'published');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'public_verify_valid_certificates' AND tablename = 'certificates') THEN
    CREATE POLICY public_verify_valid_certificates ON public.certificates FOR SELECT USING (status = 'valid');
  END IF;
END $$;
