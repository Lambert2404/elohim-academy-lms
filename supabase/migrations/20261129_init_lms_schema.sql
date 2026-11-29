-- ==============================================================================
-- Elohim Academy Learning Management System (LMS)
-- Production PostgreSQL Database Schema & Row-Level Security (RLS)
-- Version: 1.0.0
-- ==============================================================================

-- 1. Create User Profiles Table (Linked to Supabase auth.users or standalone auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(32) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
    avatar_url TEXT,
    bio TEXT,
    organization VARCHAR(255) DEFAULT 'Elohim Academy',
    is_email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Student Learning Progress & Learning Continuity State Table
CREATE TABLE IF NOT EXISTS public.student_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_module_id INT DEFAULT 1,
    last_lesson_id VARCHAR(64) DEFAULT '1-1',
    last_video_id VARCHAR(64),
    last_video_timestamp NUMERIC DEFAULT 0,
    completed_lessons JSONB DEFAULT '[]'::jsonb,
    quiz_scores JSONB DEFAULT '{}'::jsonb,
    completed_labs JSONB DEFAULT '[]'::jsonb,
    video_progress JSONB DEFAULT '{}'::jsonb,
    course_completion_percentage INT DEFAULT 0,
    total_study_minutes INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_progress UNIQUE(user_id)
);

-- 3. Issued Digital Certificates Table
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_id VARCHAR(64) UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    student_name VARCHAR(255) NOT NULL,
    course_title VARCHAR(255) NOT NULL,
    score INT NOT NULL CHECK (score >= 75),
    status VARCHAR(32) NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked', 'pending')),
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    founder_name VARCHAR(255) NOT NULL,
    founder_designation VARCHAR(255) NOT NULL
);

-- 4. Learning Resources Library Table
CREATE TABLE IF NOT EXISTS public.resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(64) NOT NULL CHECK (category IN (
        'pdf-notes', 'study-guide', 'cisco-docs', 'video-lesson', 
        'packet-tracer', 'command-reference', 'practice-questions', 'diagram'
    )),
    module_id INT,
    source VARCHAR(255) NOT NULL,
    access_url TEXT NOT NULL,
    download_url TEXT,
    file_size VARCHAR(32),
    language VARCHAR(32) DEFAULT 'English',
    is_free BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Central Academy Brand Settings Table (Single-Row Admin Configuration)
CREATE TABLE IF NOT EXISTS public.brand_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    academy_name VARCHAR(255) NOT NULL DEFAULT 'Elohim Academy',
    tagline TEXT NOT NULL DEFAULT 'Empowering Minds. Building Skills. Transforming Futures.',
    logo_url TEXT,
    favicon_url TEXT,
    founder_name VARCHAR(255) NOT NULL DEFAULT 'Dr. S. K. Elohim',
    founder_designation VARCHAR(255) NOT NULL DEFAULT 'Founder, Elohim Academy',
    signature_image_url TEXT,
    is_authentic_signature_supplied BOOLEAN DEFAULT FALSE,
    seal_image_url TEXT,
    contact_email VARCHAR(255) DEFAULT 'support@elohim.academy',
    contact_phone VARCHAR(64) DEFAULT '+1 (555) 019-8234',
    contact_address TEXT DEFAULT '120 Technology Parkway, Innovation Campus',
    contact_website VARCHAR(255) DEFAULT 'https://elohim.academy',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for High Performance Queries
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_student_id ON public.profiles(student_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_user ON public.student_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.certificates(certificate_id);
CREATE INDEX IF NOT EXISTS idx_resources_category ON public.resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_module ON public.resources(module_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Strict Isolation: One student can NEVER see another student's private data!
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: Students can read and update only their own profile. Admins can read all.
CREATE POLICY "Users can view own profile" 
    ON public.profiles FOR SELECT 
    USING (auth.uid() = id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Users can update own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);

-- Student Progress: Strictly user-specific!
CREATE POLICY "Students can access only their own progress" 
    ON public.student_progress FOR ALL 
    USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'instructor'));

-- Certificates: Owner can view; Public can verify specific certificate_id without auth
CREATE POLICY "Students can view own certificates" 
    ON public.certificates FOR SELECT 
    USING (auth.uid() = user_id OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

CREATE POLICY "Public can verify valid certificates by ID" 
    ON public.certificates FOR SELECT 
    USING (status = 'valid');

-- Resources: Publicly readable by all enrolled students
CREATE POLICY "Enrolled students can read resources" 
    ON public.resources FOR SELECT 
    TO authenticated 
    USING (true);

CREATE POLICY "Admins can manage resources" 
    ON public.resources FOR ALL 
    USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Brand Settings: Read-only for all; Update restricted to admins
CREATE POLICY "Anyone can view brand settings" 
    ON public.brand_settings FOR SELECT 
    USING (true);

CREATE POLICY "Only admins can update brand settings" 
    ON public.brand_settings FOR UPDATE 
    USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');
