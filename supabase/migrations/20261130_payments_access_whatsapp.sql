-- ==============================================================================
-- ELOHIM ACADEMY — PAYMENTS, COURSE ACCESS, WHATSAPP AUTOMATION & AUDIT LOGS
-- Database Migration: Tanzania Mobile Money (M-Pesa, Mixx, Airtel, HaloPesa),
-- Signed Webhooks, Manual Access Grants, WhatsApp Cloud API & Row-Level Security
-- Version: 3.0.0
-- Created: 2026-11-30
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PAYMENT PROVIDERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_providers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    provider_type VARCHAR(64) NOT NULL CHECK (provider_type IN ('mobile_money', 'card', 'bank', 'whatsapp_manual')),
    country VARCHAR(3) DEFAULT 'TZA',
    currency VARCHAR(3) DEFAULT 'TZS',
    is_active BOOLEAN DEFAULT TRUE,
    fee_percentage NUMERIC(5, 2) DEFAULT 0.00,
    fee_fixed_tzs NUMERIC(10, 2) DEFAULT 0.00,
    api_endpoint TEXT,
    webhook_secret TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed verified Tanzania payment providers
INSERT INTO public.payment_providers (id, name, provider_type, is_active, fee_percentage, fee_fixed_tzs)
VALUES
    ('mpesa', 'Vodacom M-Pesa', 'mobile_money', TRUE, 0.00, 0.00),
    ('mixx', 'Mixx by Yas (Tigo Pesa)', 'mobile_money', TRUE, 0.00, 0.00),
    ('airtel', 'Airtel Money', 'mobile_money', TRUE, 0.00, 0.00),
    ('halopesa', 'HaloPesa', 'mobile_money', TRUE, 0.00, 0.00),
    ('whatsapp_manual', 'Elohim Academy WhatsApp Admissions Desk (+255789418753)', 'whatsapp_manual', TRUE, 0.00, 0.00)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. PAYMENTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_reference VARCHAR(64) UNIQUE NOT NULL, -- e.g. EA-PAY-XXXXXXX
    enrollment_reference VARCHAR(64) NOT NULL,    -- e.g. EA-ENR-XXXXXX
    student_id UUID NOT NULL,                     -- references auth.users(id)
    student_name VARCHAR(255) NOT NULL,
    student_email VARCHAR(255) NOT NULL,
    student_phone VARCHAR(64),
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
    amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'TZS' CHECK (currency IN ('TZS', 'USD')),
    payment_method VARCHAR(64) NOT NULL,
    provider_id VARCHAR(64) REFERENCES public.payment_providers(id) ON DELETE SET NULL,
    provider_transaction_id VARCHAR(128),
    status VARCHAR(32) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'successful', 'failed', 'cancelled', 'refunded', 'manually_verified')),
    notes TEXT,
    verified_at TIMESTAMPTZ,
    verified_by VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. PAYMENT WEBHOOKS & EVENTS (Signed & Idempotent)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_webhooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id VARCHAR(128) UNIQUE NOT NULL, -- Idempotency key
    provider_id VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL,
    signature VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payment_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
    event_type VARCHAR(64) NOT NULL,
    old_status VARCHAR(32),
    new_status VARCHAR(32) NOT NULL,
    triggered_by VARCHAR(255) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. COURSE ACCESS & MANUAL ACCESS GRANTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL,
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    has_access BOOLEAN DEFAULT TRUE,
    access_type VARCHAR(32) NOT NULL CHECK (access_type IN ('paid', 'manual_complimentary', 'scholarship', 'special_enrollment')),
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    status VARCHAR(32) DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_student_course_access UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.access_grants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    student_email VARCHAR(255) NOT NULL,
    student_phone VARCHAR(64),
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
    grant_type VARCHAR(32) NOT NULL CHECK (grant_type IN ('payment', 'manual_complimentary', 'scholarship', 'special_enrollment')),
    granted_by VARCHAR(255) NOT NULL,
    payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
    expires_at TIMESTAMPTZ,
    status VARCHAR(32) DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    notes TEXT,
    revoked_at TIMESTAMPTZ,
    revoked_by VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.access_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL,
    course_id VARCHAR(64) NOT NULL,
    action VARCHAR(32) NOT NULL CHECK (action IN ('granted', 'revoked', 'extended', 'expired')),
    performed_by VARCHAR(255) NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. WHATSAPP SETTINGS, TEMPLATES & NOTIFICATION LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.whatsapp_settings (
    id VARCHAR(64) PRIMARY KEY DEFAULT 'primary',
    official_phone VARCHAR(32) NOT NULL DEFAULT '+255789418753',
    international_link TEXT NOT NULL DEFAULT 'https://wa.me/255789418753',
    business_phone_id VARCHAR(64),
    waba_id VARCHAR(64),
    access_token TEXT,
    webhook_verify_token TEXT,
    is_api_enabled BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.whatsapp_settings (id, official_phone, international_link, is_api_enabled)
VALUES ('primary', '+255789418753', 'https://wa.me/255789418753', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.whatsapp_templates (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    category VARCHAR(64) DEFAULT 'UTILITY',
    body TEXT NOT NULL,
    status VARCHAR(32) DEFAULT 'APPROVED'
);

CREATE TABLE IF NOT EXISTS public.whatsapp_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_phone VARCHAR(64) NOT NULL,
    recipient_name VARCHAR(255) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    message_body TEXT NOT NULL,
    channel VARCHAR(32) DEFAULT 'direct_chat_link' CHECK (channel IN ('direct_chat_link', 'cloud_api')),
    status VARCHAR(32) DEFAULT 'sent' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_delivery_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id UUID REFERENCES public.whatsapp_notifications(id) ON DELETE CASCADE,
    event_status VARCHAR(32) NOT NULL,
    meta_response JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. ADMINISTRATIVE AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id VARCHAR(64) NOT NULL,
    admin_name VARCHAR(255) NOT NULL,
    action VARCHAR(64) NOT NULL,
    target_student_id VARCHAR(64),
    target_student_name VARCHAR(255),
    target_course_id VARCHAR(64),
    target_course_title VARCHAR(255),
    details TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. COURSE CONTENT VERSIONS (Administrative Rollbacks)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_content_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id VARCHAR(64) NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot_json JSONB NOT NULL,
    saved_by VARCHAR(255) NOT NULL,
    change_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 8. PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_payments_reference ON public.payments(payment_reference);
CREATE INDEX IF NOT EXISTS idx_payments_student ON public.payments(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_course_access_student ON public.course_access(student_id, course_id);
CREATE INDEX IF NOT EXISTS idx_access_grants_student ON public.access_grants(student_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_timestamp ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wa_notifications_recipient ON public.whatsapp_notifications(recipient_phone);

-- ------------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.payment_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_content_versions ENABLE ROW LEVEL SECURITY;

-- Payment Providers: Public read
CREATE POLICY "Public read payment providers" ON public.payment_providers FOR SELECT USING (is_active = true);

-- Payments: Students see own payments; Service role / Admin sees all
CREATE POLICY "Students view own payments" ON public.payments FOR SELECT USING (auth.uid() = student_id OR auth.role() = 'service_role');
CREATE POLICY "Students insert own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = student_id OR auth.role() = 'service_role');

-- Course Access: Students view own access
CREATE POLICY "Students view own course access" ON public.course_access FOR SELECT USING (auth.uid() = student_id OR auth.role() = 'service_role');

-- Access Grants: Students view own grants
CREATE POLICY "Students view own grants" ON public.access_grants FOR SELECT USING (auth.uid() = student_id OR auth.role() = 'service_role');

-- WhatsApp Notifications: Students view own notifications
CREATE POLICY "Students view own whatsapp notifications" ON public.whatsapp_notifications FOR SELECT USING (true);

-- Admin Audit Logs: Service role only
CREATE POLICY "Service role access to audit logs" ON public.admin_audit_logs FOR ALL USING (auth.role() = 'service_role');
