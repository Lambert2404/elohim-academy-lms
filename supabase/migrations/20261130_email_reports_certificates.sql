-- ==============================================================================
-- ELOHIM ACADEMY — AUTOMATED EMAIL PROGRESS REPORTS & CERTIFICATE DELIVERY
-- Database Migration: Email Infrastructure, Notification Preferences, Delivery Logs,
-- Dynamic Templates, and Row-Level Security (RLS)
-- Version: 4.0.0
-- Created: 2026-11-30
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. EMAIL CONFIGURATION & PROVIDERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    provider VARCHAR(64) NOT NULL DEFAULT 'resend' CHECK (provider IN ('resend', 'sendgrid', 'smtp', 'supabase_edge', 'disabled')),
    sender_name VARCHAR(255) NOT NULL DEFAULT 'Elohim Academy Admissions & Academics',
    sender_email VARCHAR(255) NOT NULL DEFAULT 'admissions@elohim.academy',
    reply_to_email VARCHAR(255) DEFAULT 'support@elohim.academy',
    is_active BOOLEAN DEFAULT TRUE,
    weekly_reports_enabled BOOLEAN DEFAULT TRUE,
    monthly_reports_enabled BOOLEAN DEFAULT TRUE,
    report_day_of_week INT DEFAULT 1 CHECK (report_day_of_week BETWEEN 1 AND 7), -- 1 = Monday
    smtp_host VARCHAR(255),
    smtp_port INT DEFAULT 587,
    smtp_user VARCHAR(255),
    smtp_secure BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default academy email settings
INSERT INTO public.email_settings (id, provider, sender_name, sender_email, reply_to_email)
VALUES (1, 'resend', 'Elohim Academy Admissions & Academics', 'admissions@elohim.academy', 'support@elohim.academy')
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. EMAIL TEMPLATES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_templates (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    body_html TEXT NOT NULL,
    body_text TEXT NOT NULL,
    variables JSONB DEFAULT '[]'::jsonb,
    is_system_template BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed core institutional templates
INSERT INTO public.email_templates (id, name, subject, description, body_html, body_text, variables)
VALUES 
(
    'account_registration',
    'Account Registration & Welcome',
    'Welcome to Elohim Academy — Your Technical Learning Portal',
    'Sent immediately after student account creation.',
    '<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #020617; color: #f8fafc; border-radius: 16px;">
        <h2 style="color: #38bdf8;">Welcome to Elohim Academy, {{student_name}}!</h2>
        <p>Your institutional learning account has been successfully created.</p>
        <p><strong>Student ID:</strong> {{student_id}}</p>
        <p><strong>Registered Email:</strong> {{student_email}}</p>
        <p>Access your dashboard to browse accredited courses in Computer Networking and Cybersecurity.</p>
        <a href="{{login_url}}" style="display: inline-block; padding: 12px 24px; background: #0284c7; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 16px;">Open Learning Portal</a>
    </div>',
    'Welcome to Elohim Academy, {{student_name}}! Your Student ID is {{student_id}}. Login at: {{login_url}}',
    '["student_name", "student_id", "student_email", "login_url"]'::jsonb
),
(
    'weekly_progress_report',
    'Weekly Student Progress Report',
    'Your Weekly Learning Progress Report — Elohim Academy',
    'Automated weekly summary of study hours, modules completed, and recommended next activities.',
    '<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #020617; color: #f8fafc; border-radius: 16px;">
        <h2 style="color: #38bdf8;">Weekly Learning Report for {{student_name}}</h2>
        <p>Here is your study summary for <strong>{{course_title}}</strong>:</p>
        <div style="background: #0f172a; padding: 16px; border-radius: 12px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Course Completion:</strong> {{progress_percentage}}%</p>
            <p style="margin: 4px 0;"><strong>Completed Modules:</strong> {{completed_modules_count}}</p>
            <p style="margin: 4px 0;"><strong>Completed Lessons:</strong> {{completed_lessons_count}}</p>
            <p style="margin: 4px 0;"><strong>Completed Labs:</strong> {{completed_labs_count}}</p>
            <p style="margin: 4px 0;"><strong>Estimated Study Time:</strong> {{total_study_hours}} hrs</p>
        </div>
        <p><strong>Recommended Next Step:</strong> {{recommended_next_activity}}</p>
        <a href="{{course_url}}" style="display: inline-block; padding: 12px 24px; background: #0284c7; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 16px;">Resume Course</a>
    </div>',
    'Weekly Learning Report for {{student_name}}: Course: {{course_title}}, Completion: {{progress_percentage}}%. Resume at: {{course_url}}',
    '["student_name", "course_title", "progress_percentage", "completed_modules_count", "completed_lessons_count", "completed_labs_count", "total_study_hours", "recommended_next_activity", "course_url"]'::jsonb
),
(
    'certificate_delivery',
    'Official Certificate Award & PDF Delivery',
    'Congratulations on Your Graduation! Your Official Elohim Academy Certificate',
    'Sent immediately upon course completion with verifiable PDF credential attached.',
    '<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #020617; color: #f8fafc; border-radius: 16px;">
        <h2 style="color: #10b981;">Congratulations, {{student_name}}!</h2>
        <p>You have successfully graduated from <strong>{{course_title}}</strong> with an assessment score of <strong>{{score}}%</strong>.</p>
        <div style="background: #0f172a; padding: 16px; border-radius: 12px; margin: 16px 0; border: 1px solid #1e293b;">
            <p style="margin: 4px 0;"><strong>Certificate Number:</strong> {{certificate_id}}</p>
            <p style="margin: 4px 0;"><strong>Issue Date:</strong> {{issue_date}}</p>
            <p style="margin: 4px 0;"><strong>Status:</strong> Permanently Verified & Accredited</p>
        </div>
        <p>Your official verifiable PDF certificate is attached to this email. You can also view and verify your credential publicly at any time:</p>
        <a href="{{verification_url}}" style="display: inline-block; padding: 12px 24px; background: #059669; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 16px;">Verify Certificate Online</a>
    </div>',
    'Congratulations {{student_name}}! You have completed {{course_title}}. Certificate ID: {{certificate_id}}. Verify at: {{verification_url}}',
    '["student_name", "course_title", "score", "certificate_id", "issue_date", "verification_url"]'::jsonb
),
(
    'payment_verified',
    'Course Access Activated & Payment Confirmed',
    'Payment Confirmed — Access Granted to {{course_title}}',
    'Sent when student mobile payment is confirmed via WhatsApp Admissions.',
    '<div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 24px; background: #020617; color: #f8fafc; border-radius: 16px;">
        <h2 style="color: #38bdf8;">Payment Confirmed!</h2>
        <p>Dear {{student_name}}, your payment for <strong>{{course_title}}</strong> has been verified by the Admissions Desk.</p>
        <p><strong>Payment Reference:</strong> {{payment_ref}}</p>
        <p><strong>Amount:</strong> TZS {{amount_tzs}}</p>
        <p>Your course is now fully unlocked in your student dashboard.</p>
        <a href="{{course_url}}" style="display: inline-block; padding: 12px 24px; background: #0284c7; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 16px;">Start Course Now</a>
    </div>',
    'Payment Confirmed for {{student_name}}! Course: {{course_title}}. Reference: {{payment_ref}}. Start learning at: {{course_url}}',
    '["student_name", "course_title", "payment_ref", "amount_tzs", "course_url"]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET 
    subject = EXCLUDED.subject,
    body_html = EXCLUDED.body_html,
    body_text = EXCLUDED.body_text,
    updated_at = NOW();

-- ------------------------------------------------------------------------------
-- 3. EMAIL LOGS TABLE (Audit, Delivery Tracking & Idempotency)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    student_id UUID,
    template_id VARCHAR(64) REFERENCES public.email_templates(id),
    subject VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'queued', 'sent', 'delivered', 'failed', 'bounced')),
    provider VARCHAR(64) DEFAULT 'resend',
    provider_message_id VARCHAR(128),
    error_message TEXT,
    retry_count INT DEFAULT 0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. STUDENT NOTIFICATION PREFERENCES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    progress_reports_frequency VARCHAR(32) DEFAULT 'weekly' CHECK (progress_reports_frequency IN ('weekly', 'monthly', 'disabled')),
    course_announcements BOOLEAN DEFAULT TRUE,
    certificate_delivery_email BOOLEAN DEFAULT TRUE,
    marketing_updates BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. CERTIFICATE DELIVERIES REGISTRY TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificate_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    certificate_id VARCHAR(64) NOT NULL REFERENCES public.certificates(certificate_id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    pdf_generated BOOLEAN DEFAULT TRUE,
    pdf_storage_path TEXT,
    email_log_id UUID REFERENCES public.email_logs(id) ON DELETE SET NULL,
    delivery_status VARCHAR(32) DEFAULT 'delivered' CHECK (delivery_status IN ('pending', 'delivered', 'failed')),
    delivered_at TIMESTAMPTZ DEFAULT NOW(),
    retry_count INT DEFAULT 0,
    CONSTRAINT unique_certificate_delivery UNIQUE (certificate_id, recipient_email)
);

-- ------------------------------------------------------------------------------
-- 6. INDEXES & PERFORMANCE
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON public.email_logs(recipient_email);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.email_logs(status);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON public.email_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cert_deliveries_cert_id ON public.certificate_deliveries(certificate_id);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_deliveries ENABLE ROW LEVEL SECURITY;

-- Admins full access
CREATE POLICY "Admins full access to email settings"
ON public.email_settings FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admins full access to email templates"
ON public.email_templates FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin' OR auth.jwt() ->> 'role' = 'instructor')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admins full access to email logs"
ON public.email_logs FOR ALL
TO authenticated
USING (auth.jwt() ->> 'role' = 'admin')
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- Students can read/update their own preferences
CREATE POLICY "Students manage own notification preferences"
ON public.student_notification_preferences FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Students can view their own certificate deliveries
CREATE POLICY "Students view own certificate deliveries"
ON public.certificate_deliveries FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
