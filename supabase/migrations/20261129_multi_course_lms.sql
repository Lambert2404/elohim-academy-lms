-- ==============================================================================
-- ELOHIM ACADEMY — MULTI-COURSE LEARNING MANAGEMENT SYSTEM (LMS)
-- Database Migration: Multi-Course Architecture, Google Drive Video Integration,
-- Student Enrollments, Isolated Learning Progress, and Row-Level Security (RLS)
-- Version: 2.0.0
-- Created: 2026-11-29
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. INSTRUCTORS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_instructors (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    bio TEXT,
    email VARCHAR(255),
    avatar_url TEXT,
    credentials TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. COURSES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    subtitle TEXT,
    description TEXT NOT NULL,
    category VARCHAR(64) NOT NULL CHECK (category IN ('networking', 'cybersecurity', 'programming', 'database', 'cloud', 'it-fundamentals', 'general')),
    difficulty VARCHAR(32) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    estimated_duration VARCHAR(64) NOT NULL,
    language VARCHAR(64) DEFAULT 'English',
    is_free BOOLEAN DEFAULT TRUE,
    price NUMERIC(10, 2) DEFAULT 0.00,
    status VARCHAR(32) DEFAULT 'draft' CHECK (status IN ('draft', 'under_review', 'published', 'archived')),
    rating NUMERIC(3, 2) DEFAULT 5.00,
    reviews_count INT DEFAULT 0,
    instructor_id VARCHAR(64) REFERENCES public.course_instructors(id) ON DELETE SET NULL,
    thumbnail_url TEXT,
    cover_image_url TEXT,
    prerequisites TEXT[] DEFAULT '{}',
    learning_outcomes TEXT[] DEFAULT '{}',
    target_audience TEXT[] DEFAULT '{}',
    certificate_eligible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. COURSE MODULES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_modules (
    id VARCHAR(64) PRIMARY KEY,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    order_num INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_module_order_per_course UNIQUE (course_id, order_num)
);

-- ------------------------------------------------------------------------------
-- 4. COURSE LESSONS TABLE (Videos, Labs, Reading, Quizzes, Interactive)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_lessons (
    id VARCHAR(64) PRIMARY KEY,
    module_id VARCHAR(64) NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content_type VARCHAR(32) NOT NULL CHECK (content_type IN ('video', 'reading', 'lab', 'quiz', 'interactive')),
    duration_minutes INT NOT NULL DEFAULT 10,
    content TEXT,
    video_url TEXT,
    drive_preview_url TEXT,
    drive_download_url TEXT,
    checkpoints JSONB DEFAULT '[]'::jsonb,
    resources JSONB DEFAULT '[]'::jsonb,
    is_free_preview BOOLEAN DEFAULT FALSE,
    order_num INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_lesson_order_per_module UNIQUE (module_id, order_num)
);

-- ------------------------------------------------------------------------------
-- 5. COURSE ENROLLMENTS TABLE (Isolated Per User & Course)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL, -- references auth.users(id) in Supabase
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(32) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'dropped')),
    progress_percentage INT DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
    last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
    last_module_id VARCHAR(64),
    last_lesson_id VARCHAR(64),
    completed_lesson_ids TEXT[] DEFAULT '{}',
    certificate_id VARCHAR(64),
    certificate_issued_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_course_enrollment UNIQUE (user_id, course_id)
);

-- ------------------------------------------------------------------------------
-- 6. STUDENT DETAILED LESSON PROGRESS TABLE (Automatic Continuity & Video Timestamps)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_lesson_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    lesson_id VARCHAR(64) NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    video_seconds_watched INT DEFAULT 0,
    video_completed BOOLEAN DEFAULT FALSE,
    checkpoints_passed JSONB DEFAULT '[]'::jsonb,
    last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_lesson_progress UNIQUE (user_id, lesson_id)
);

-- ------------------------------------------------------------------------------
-- 7. QUIZ AND ASSESSMENT ATTEMPTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    module_id VARCHAR(64),
    quiz_id VARCHAR(64) NOT NULL,
    score INT NOT NULL,
    total_points INT NOT NULL,
    percentage INT NOT NULL,
    passed BOOLEAN NOT NULL,
    answers JSONB DEFAULT '{}'::jsonb,
    attempt_duration_seconds INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 8. COURSE CERTIFICATES REGISTRY TABLE (Publicly Verifiable via /verify)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    certificate_id VARCHAR(64) UNIQUE NOT NULL,
    user_id UUID NOT NULL,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
    student_name VARCHAR(255) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    course_title VARCHAR(255) NOT NULL,
    issue_date TIMESTAMPTZ DEFAULT NOW(),
    score INT NOT NULL,
    credential_hash VARCHAR(128) NOT NULL,
    status VARCHAR(32) DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    instructor_name VARCHAR(255),
    verification_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 9. PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_status ON public.courses(status);
CREATE INDEX IF NOT EXISTS idx_course_modules_course_id ON public.course_modules(course_id);
CREATE INDEX IF NOT EXISTS idx_course_lessons_module_id ON public.course_lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_course_lessons_course_id ON public.course_lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON public.course_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON public.course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON public.student_lesson_progress(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON public.quiz_attempts(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_certificates_cert_id ON public.course_certificates(certificate_id);

-- ------------------------------------------------------------------------------
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

-- Enable RLS on all tables
ALTER TABLE public.course_instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_certificates ENABLE ROW LEVEL SECURITY;

-- Instructors: Anyone can read instructors of published courses
CREATE POLICY "Public read access to instructors"
    ON public.course_instructors FOR SELECT
    USING (true);

-- Courses: Anyone can read published courses; Staff can read/write all
CREATE POLICY "Public read published courses"
    ON public.courses FOR SELECT
    USING (status = 'published' OR auth.role() = 'service_role');

-- Modules & Lessons: Anyone can read modules/lessons of published courses
CREATE POLICY "Public read modules of published courses"
    ON public.course_modules FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.courses c
        WHERE c.id = course_modules.course_id AND (c.status = 'published' OR auth.role() = 'service_role')
    ));

CREATE POLICY "Public read lessons of published courses"
    ON public.course_lessons FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.courses c
        WHERE c.id = course_lessons.course_id AND (c.status = 'published' OR auth.role() = 'service_role')
    ));

-- Enrollments: User can only see and manage their own enrollments
CREATE POLICY "Users can view own enrollments"
    ON public.course_enrollments FOR SELECT
    USING (auth.uid() = user_id OR auth.role() = 'service_role');

CREATE POLICY "Users can insert own enrollments"
    ON public.course_enrollments FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'service_role');

CREATE POLICY "Users can update own enrollments"
    ON public.course_enrollments FOR UPDATE
    USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- Lesson Progress: User can only see and update their own lesson progress
CREATE POLICY "Users can view own lesson progress"
    ON public.student_lesson_progress FOR SELECT
    USING (auth.uid() = user_id OR auth.role() = 'service_role');

CREATE POLICY "Users can insert and update own lesson progress"
    ON public.student_lesson_progress FOR ALL
    USING (auth.uid() = user_id OR auth.role() = 'service_role');

-- Quiz Attempts: User can only view and insert their own attempts
CREATE POLICY "Users can view own quiz attempts"
    ON public.quiz_attempts FOR SELECT
    USING (auth.uid() = user_id OR auth.role() = 'service_role');

CREATE POLICY "Users can insert own quiz attempts"
    ON public.quiz_attempts FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.role() = 'service_role');

-- Certificates: Public read for verification; system can create
CREATE POLICY "Public can view valid certificates"
    ON public.course_certificates FOR SELECT
    USING (true);

-- ------------------------------------------------------------------------------
-- 11. INITIAL SEED DATA (Instructors & Flagship Courses)
-- ------------------------------------------------------------------------------
INSERT INTO public.course_instructors (id, name, title, bio, email)
VALUES
    ('inst-01', 'Prof. David K. Mensah', 'Lead Network Systems Instructor, CCNA Certified', 'Over 15 years designing enterprise network topologies and educating engineering cohorts.', 'instructor@elohim.academy'),
    ('inst-02', 'ZeroToMastery Security Academy', 'Cybersecurity Engineering Faculty', 'Specialists in network protocol analysis, threat hunting, and defensive network posture.', 'cyber@elohim.academy')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.courses (id, slug, title, subtitle, description, category, difficulty, estimated_duration, is_free, status, instructor_id, rating, learning_outcomes)
VALUES
    (
        'course-net-01',
        'networking-basics-zero-to-practical',
        'Networking Basics – From Zero to Practical Networking',
        'The comprehensive foundational engineering course inspired by Cisco Networking Academy standards.',
        'Master foundational protocols, Ethernet MAC forwarding, bitwise IPv4 subnetting, router default gateways, DHCP, DNS, and hands-on network troubleshooting using our deterministic browser simulator.',
        'networking',
        'beginner',
        '22 Hours',
        TRUE,
        'published',
        'inst-01',
        4.95,
        ARRAY[
            'Understand the 7-layer OSI and 4-layer TCP/IP models.',
            'Calculate IPv4 address subnet masks, network IDs, and broadcast addresses.',
            'Configure Layer 2 Ethernet switches and Layer 3 routers in virtual topologies.',
            'Diagnose network faults using ping, ipconfig, tracert, and arp.'
        ]
    ),
    (
        'course-cyber-net-02',
        'networking-for-cybersecurity-defense',
        'Introduction to Networking for Cybersecurity & Defense',
        'Comprehensive 28-lecture series streaming directly from Elohim Academy Cloud Storage.',
        'Gain crucial defensive networking skills: packet sniffing, TCP handshakes, port vulnerabilities, DNS hijacking, firewall filtering, and encrypted transport layer mechanisms with interactive checkpoints.',
        'cybersecurity',
        'beginner',
        '6.5 Hours',
        TRUE,
        'published',
        'inst-02',
        4.98,
        ARRAY[
            'Analyze packet structures and protocol headers relevant to cyber defense.',
            'Understand Wireshark packet capture fundamentals and protocol analysis.',
            'Inspect TCP 3-way handshakes and connection teardowns for anomalous behavior.',
            'Secure local networks against ARP spoofing, DHCP starvation, and rogue access points.'
        ]
    )
ON CONFLICT (id) DO NOTHING;
