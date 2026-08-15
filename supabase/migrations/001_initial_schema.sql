-- ============================================================================
-- EduWeb Supabase Foundation Migration: Phase 1
-- Migration: 001_initial_schema.sql
-- Description: Complete schema, custom enums, tables, foreign keys, indexes,
--              triggers, helper functions, and Row-Level Security (RLS) policies.
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CUSTOM ENUMS
DO $$ BEGIN
    CREATE TYPE public.user_role AS ENUM (
        'super_admin',
        'institution_admin',
        'admin',
        'editor',
        'publisher',
        'viewer'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.user_status AS ENUM ('active', 'suspended', 'invited');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.content_status AS ENUM ('draft', 'published', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.notice_category AS ENUM (
        'General', 'Academic', 'Exam', 'Admission', 'Holiday', 'Tender'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.notice_priority AS ENUM ('normal', 'urgent', 'highlight');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.teacher_department AS ENUM (
        'Science', 'Arts', 'Commerce', 'General', 'Language', 'Religion', 'ICT', 'Sports'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.committee_category AS ENUM (
        'President', 'Donor', 'Founder', 'Teacher Representative', 'Guardian Representative', 'Member'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.download_category AS ENUM (
        'Admission', 'Syllabus', 'Routine', 'Form', 'Forms', 'Result', 'Prospectus', 'Academic', 'Other'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.media_category AS ENUM (
        'branding', 'notices', 'teachers', 'gallery', 'documents', 'general'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================================================
-- 3. TABLES (16 CORE DOMAIN & AUDIT TABLES)
-- ============================================================================

-- 1) Institutions (Root Multi-Tenant Table)
CREATE TABLE IF NOT EXISTS public.institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_code TEXT UNIQUE NOT NULL,
    name_bangla TEXT NOT NULL,
    name_english TEXT NOT NULL,
    short_name TEXT,
    eiin TEXT UNIQUE NOT NULL,
    institute_code TEXT,
    institution_type TEXT DEFAULT 'school_and_college',
    estd_year INTEGER NOT NULL,
    tagline_bangla TEXT,
    tagline_english TEXT,
    logo_url TEXT,
    monogram_url TEXT,
    favicon_url TEXT,
    banner_url TEXT,
    contact JSONB NOT NULL DEFAULT '{}'::jsonb,
    social_links JSONB DEFAULT '{}'::jsonb,
    theme JSONB NOT NULL DEFAULT '{}'::jsonb,
    about_bangla TEXT,
    about_english TEXT,
    mission_bangla TEXT,
    mission_english TEXT,
    vision_bangla TEXT,
    vision_english TEXT,
    recognition_bangla TEXT,
    recognition_english TEXT,
    mpo_status TEXT DEFAULT 'mpo',
    mpo_code TEXT,
    maintenance_mode BOOLEAN DEFAULT FALSE,
    active_language_default TEXT DEFAULT 'bn',
    features JSONB DEFAULT '{"enableOnlineAdmission": true, "enableNoticePopup": true, "enableResultPortal": true}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID
);

-- 2) Users Profile Table (Extends auth.users 1:1)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    role public.user_role NOT NULL DEFAULT 'viewer',
    phone_number TEXT,
    avatar_url TEXT,
    permissions JSONB DEFAULT '[]'::jsonb,
    status public.user_status NOT NULL DEFAULT 'active',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_super_admin_institution CHECK (
        (role = 'super_admin' AND institution_id IS NULL) OR 
        (role != 'super_admin' AND institution_id IS NOT NULL)
    )
);

-- 3) Dynamic Pages
CREATE TABLE IF NOT EXISTS public.pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    subtitle_bangla TEXT,
    subtitle_english TEXT,
    slug TEXT NOT NULL,
    category TEXT DEFAULT 'custom',
    banner_image_url TEXT,
    featured_image_url TEXT,
    content_bangla TEXT,
    content_english TEXT,
    blocks JSONB DEFAULT '[]'::jsonb,
    status public.content_status NOT NULL DEFAULT 'draft',
    show_in_nav BOOLEAN DEFAULT TRUE,
    is_system_core BOOLEAN DEFAULT FALSE,
    seo JSONB DEFAULT '{"metaTitle": "", "metaDescription": ""}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    UNIQUE(institution_id, slug)
);

-- 4) Notices & Announcements
CREATE TABLE IF NOT EXISTS public.notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    category public.notice_category NOT NULL DEFAULT 'General',
    priority public.notice_priority NOT NULL DEFAULT 'normal',
    publish_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expiry_date TIMESTAMPTZ,
    content_html_bangla TEXT,
    content_html_english TEXT,
    summary_bangla TEXT,
    summary_english TEXT,
    featured_image_url TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    status public.content_status NOT NULL DEFAULT 'draft',
    views_count INTEGER DEFAULT 0,
    seo JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    UNIQUE(institution_id, slug)
);

-- 5) Teachers & Faculty
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    name_bangla TEXT NOT NULL,
    name_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    designation_bangla TEXT NOT NULL,
    designation_english TEXT NOT NULL,
    department public.teacher_department NOT NULL DEFAULT 'General',
    subject_bangla TEXT,
    subject_english TEXT,
    qualifications_bangla TEXT[] DEFAULT ARRAY[]::TEXT[],
    qualifications_english TEXT[] DEFAULT ARRAY[]::TEXT[],
    joining_date DATE,
    pds_index_no TEXT,
    blood_group TEXT,
    email_public TEXT,
    phone_public TEXT,
    photo_url TEXT,
    display_order INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    bio_bangla TEXT,
    bio_english TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institution_id, slug)
);

-- 6) Staff Members
CREATE TABLE IF NOT EXISTS public.staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    name_bangla TEXT NOT NULL,
    name_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    designation_bangla TEXT NOT NULL,
    designation_english TEXT NOT NULL,
    department_bangla TEXT,
    department_english TEXT,
    joining_date DATE,
    photo_url TEXT,
    display_order INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institution_id, slug)
);

-- 7) Governing Committee Members
CREATE TABLE IF NOT EXISTS public.committee_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    name_bangla TEXT NOT NULL,
    name_english TEXT NOT NULL,
    designation_bangla TEXT NOT NULL,
    designation_english TEXT NOT NULL,
    category public.committee_category NOT NULL DEFAULT 'Member',
    photo_url TEXT,
    tenure_start DATE,
    tenure_end DATE,
    display_order INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8) Gallery Albums
CREATE TABLE IF NOT EXISTS public.gallery_albums (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    category TEXT DEFAULT 'Campus',
    description_bangla TEXT,
    description_english TEXT,
    cover_image_url TEXT NOT NULL,
    event_date DATE,
    photos JSONB DEFAULT '[]'::jsonb,
    status public.content_status NOT NULL DEFAULT 'published',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institution_id, slug)
);

-- 9) Downloads Repository
CREATE TABLE IF NOT EXISTS public.downloads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    category public.download_category NOT NULL DEFAULT 'Academic',
    description_bangla TEXT,
    description_english TEXT,
    file_url TEXT NOT NULL,
    file_name TEXT,
    file_size_bytes BIGINT,
    file_format TEXT,
    downloads_count INTEGER DEFAULT 0,
    publish_date TIMESTAMPTZ DEFAULT NOW(),
    status public.content_status NOT NULL DEFAULT 'published',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institution_id, slug)
);

-- 10) Events
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    slug TEXT NOT NULL,
    description_bangla TEXT,
    description_english TEXT,
    event_date DATE NOT NULL,
    event_time TEXT,
    location_bangla TEXT,
    location_english TEXT,
    featured_image_url TEXT,
    gallery_album_id UUID REFERENCES public.gallery_albums(id) ON DELETE SET NULL,
    status public.content_status NOT NULL DEFAULT 'published',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(institution_id, slug)
);

-- 11) Important & Useful Links
CREATE TABLE IF NOT EXISTS public.important_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    url TEXT NOT NULL,
    logo_url TEXT,
    category TEXT DEFAULT 'Official',
    display_order INTEGER DEFAULT 0,
    is_external BOOLEAN DEFAULT TRUE,
    status TEXT DEFAULT 'active'
);

-- 12) Navigation Menus (Self-referential tree)
CREATE TABLE IF NOT EXISTS public.navigation_menus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    url TEXT NOT NULL,
    is_external BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    is_enabled BOOLEAN DEFAULT TRUE,
    parent_id UUID REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
    target TEXT DEFAULT '_self',
    badge_bangla TEXT,
    badge_english TEXT,
    description_bangla TEXT,
    description_english TEXT
);

-- 13) Dynamic Homepage Layout Configurations
CREATE TABLE IF NOT EXISTS public.homepage_layouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID UNIQUE NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    sections JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

-- 14) Academic Student Statistics
CREATE TABLE IF NOT EXISTS public.student_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    class_name_bangla TEXT NOT NULL,
    class_name_english TEXT NOT NULL,
    boys_count INTEGER DEFAULT 0,
    girls_count INTEGER DEFAULT 0,
    total_count INTEGER GENERATED ALWAYS AS (boys_count + girls_count) STORED,
    section_count INTEGER DEFAULT 1
);

-- 15) Academic Holidays & Calendar
CREATE TABLE IF NOT EXISTS public.academic_holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    title_bangla TEXT NOT NULL,
    title_english TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    type TEXT DEFAULT 'National'
);

-- 16) Media Asset Metadata Repository
CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    original_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    category public.media_category NOT NULL DEFAULT 'general',
    alt_text_bangla TEXT,
    alt_text_english TEXT,
    uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17) Immutable Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    actor_email TEXT NOT NULL,
    action TEXT NOT NULL,
    target_resource TEXT NOT NULL,
    entity TEXT,
    entity_id TEXT,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    diff_summary JSONB,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_institutions_tenant_code ON public.institutions(tenant_code);
CREATE INDEX IF NOT EXISTS idx_institutions_eiin ON public.institutions(eiin);
CREATE INDEX IF NOT EXISTS idx_users_institution_id ON public.users(institution_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_pages_inst_slug ON public.pages(institution_id, slug);
CREATE INDEX IF NOT EXISTS idx_pages_status ON public.pages(status);
CREATE INDEX IF NOT EXISTS idx_notices_inst_publish ON public.notices(institution_id, publish_date DESC);
CREATE INDEX IF NOT EXISTS idx_notices_status ON public.notices(status);
CREATE INDEX IF NOT EXISTS idx_teachers_inst_order ON public.teachers(institution_id, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_staff_inst_order ON public.staff(institution_id, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_committee_inst_order ON public.committee_members(institution_id, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_gallery_inst ON public.gallery_albums(institution_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_downloads_inst_cat ON public.downloads(institution_id, category);
CREATE INDEX IF NOT EXISTS idx_events_inst_date ON public.events(institution_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_links_inst_order ON public.important_links(institution_id, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_menus_inst_parent ON public.navigation_menus(institution_id, parent_id, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_media_inst_cat ON public.media_assets(institution_id, category);
CREATE INDEX IF NOT EXISTS idx_audit_inst_time ON public.audit_logs(institution_id, timestamp DESC);

-- ============================================================================
-- 5. RLS SECURITY HELPER FUNCTIONS (SECURITY DEFINER)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_auth_user()
RETURNS public.users AS $$
  SELECT * FROM public.users WHERE id = auth.uid() AND status = 'active' LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_auth_institution_id()
RETURNS UUID AS $$
  SELECT institution_id FROM public.users WHERE id = auth.uid() AND status = 'active' LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS public.user_role AS $$
  SELECT role FROM public.users WHERE id = auth.uid() AND status = 'active' LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT (public.get_auth_role() = 'super_admin'::public.user_role);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_tenant_member(target_inst_id UUID)
RETURNS BOOLEAN AS $$
  SELECT (public.get_auth_institution_id() = target_inst_id) OR public.is_super_admin();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_tenant_admin(target_inst_id UUID)
RETURNS BOOLEAN AS $$
  SELECT public.is_super_admin() OR 
         (public.get_auth_institution_id() = target_inst_id AND public.get_auth_role() IN ('institution_admin', 'admin'));
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_tenant_editor(target_inst_id UUID)
RETURNS BOOLEAN AS $$
  SELECT public.is_super_admin() OR 
         (public.get_auth_institution_id() = target_inst_id AND public.get_auth_role() IN ('institution_admin', 'admin', 'editor'));
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_tenant_publisher(target_inst_id UUID)
RETURNS BOOLEAN AS $$
  SELECT public.is_super_admin() OR 
         (public.get_auth_institution_id() = target_inst_id AND public.get_auth_role() IN ('institution_admin', 'admin', 'editor', 'publisher'));
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ============================================================================
-- 6. IMMUNE AUTH TRIGGER & ANTI-ESCALATION TRIGGERS
-- ============================================================================

-- A) On user signup: ALWAYS forces 'viewer' role; ignores client-supplied roles.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user() 
RETURNS trigger AS $$
DECLARE
    target_inst_id UUID := NULL;
    requested_inst_text TEXT;
BEGIN
    requested_inst_text := new.raw_user_meta_data->>'institutionId';
    IF requested_inst_text IS NOT NULL AND requested_inst_text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
        SELECT id INTO target_inst_id FROM public.institutions WHERE id = requested_inst_text::UUID;
    END IF;

    -- Role is unconditionally assigned to 'viewer'
    INSERT INTO public.users (
        id,
        email,
        display_name,
        role,
        institution_id,
        status,
        created_at,
        updated_at
    )
    VALUES (
        new.id,
        new.email,
        COALESCE(NULLIF(TRIM(new.raw_user_meta_data->>'displayName'), ''), SPLIT_PART(new.email, '@', 1)),
        'viewer'::public.user_role,
        target_inst_id,
        'active'::public.user_status,
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to auth.users if trigger does not exist
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
        CREATE TRIGGER on_auth_user_created
            AFTER INSERT ON auth.users
            FOR EACH ROW EXECUTE PROCEDURE public.handle_new_auth_user();
    END IF;
END $$;

-- B) Role Change Validator (Prevent self-elevation and cross-tenant privilege changes)
CREATE OR REPLACE FUNCTION public.validate_user_role_change()
RETURNS trigger AS $$
BEGIN
    -- Super Admin check
    IF (new.role = 'super_admin' OR old.role = 'super_admin') AND NOT public.is_super_admin() THEN
        RAISE EXCEPTION 'Security violation: Only a super_admin can grant or revoke super_admin privileges.';
    END IF;

    -- Non-superadmin restrictions
    IF NOT public.is_super_admin() THEN
        IF new.institution_id != public.get_auth_institution_id() OR old.institution_id != public.get_auth_institution_id() THEN
            RAISE EXCEPTION 'Security violation: Cannot modify users belonging to another institution.';
        END IF;
        
        -- Block self-elevation
        IF new.id = auth.uid() AND new.role != old.role THEN
            RAISE EXCEPTION 'Security violation: Users cannot elevate their own role.';
        END IF;
    END IF;

    new.updated_at := NOW();
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_validate_user_role_change ON public.users;
CREATE TRIGGER trg_validate_user_role_change
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    WHEN (OLD.role IS DISTINCT FROM NEW.role OR OLD.institution_id IS DISTINCT FROM NEW.institution_id)
    EXECUTE FUNCTION public.validate_user_role_change();

-- ============================================================================
-- 7. ENABLE ROW-LEVEL SECURITY (RLS) ON ALL 16 TABLES
-- ============================================================================

ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.important_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 8. COMPREHENSIVE RLS POLICIES (CRUD)
-- ============================================================================

-- 1) INSTITUTIONS
DROP POLICY IF EXISTS "institutions_select_public" ON public.institutions;
CREATE POLICY "institutions_select_public" ON public.institutions FOR SELECT USING (true);

DROP POLICY IF EXISTS "institutions_insert_superadmin" ON public.institutions;
CREATE POLICY "institutions_insert_superadmin" ON public.institutions FOR INSERT WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "institutions_update_admin" ON public.institutions;
CREATE POLICY "institutions_update_admin" ON public.institutions FOR UPDATE 
USING (public.is_tenant_admin(id)) WITH CHECK (public.is_tenant_admin(id));

DROP POLICY IF EXISTS "institutions_delete_superadmin" ON public.institutions;
CREATE POLICY "institutions_delete_superadmin" ON public.institutions FOR DELETE USING (public.is_super_admin());

-- 2) USERS
DROP POLICY IF EXISTS "users_select" ON public.users;
CREATE POLICY "users_select" ON public.users FOR SELECT USING (
    id = auth.uid() OR public.is_super_admin() OR public.is_tenant_admin(institution_id)
);

DROP POLICY IF EXISTS "users_insert" ON public.users;
CREATE POLICY "users_insert" ON public.users FOR INSERT WITH CHECK (
    public.is_super_admin() OR (public.is_tenant_admin(institution_id) AND role != 'super_admin')
);

DROP POLICY IF EXISTS "users_update" ON public.users;
CREATE POLICY "users_update" ON public.users FOR UPDATE USING (
    id = auth.uid() OR public.is_super_admin() OR (public.is_tenant_admin(institution_id) AND role != 'super_admin')
) WITH CHECK (
    id = auth.uid() OR public.is_super_admin() OR (public.is_tenant_admin(institution_id) AND role != 'super_admin')
);

DROP POLICY IF EXISTS "users_delete" ON public.users;
CREATE POLICY "users_delete" ON public.users FOR DELETE USING (
    public.is_super_admin() OR (public.is_tenant_admin(institution_id) AND role != 'super_admin' AND id != auth.uid())
);

-- 3) PAGES
DROP POLICY IF EXISTS "pages_select" ON public.pages;
CREATE POLICY "pages_select" ON public.pages FOR SELECT USING (
    status = 'published' OR public.is_tenant_publisher(institution_id)
);
DROP POLICY IF EXISTS "pages_insert" ON public.pages;
CREATE POLICY "pages_insert" ON public.pages FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "pages_update" ON public.pages;
CREATE POLICY "pages_update" ON public.pages FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "pages_delete" ON public.pages;
CREATE POLICY "pages_delete" ON public.pages FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 4) NOTICES
DROP POLICY IF EXISTS "notices_select" ON public.notices;
CREATE POLICY "notices_select" ON public.notices FOR SELECT USING (
    status = 'published' OR public.is_tenant_publisher(institution_id)
);
DROP POLICY IF EXISTS "notices_insert" ON public.notices;
CREATE POLICY "notices_insert" ON public.notices FOR INSERT WITH CHECK (public.is_tenant_publisher(institution_id));
DROP POLICY IF EXISTS "notices_update" ON public.notices;
CREATE POLICY "notices_update" ON public.notices FOR UPDATE USING (public.is_tenant_publisher(institution_id)) WITH CHECK (public.is_tenant_publisher(institution_id));
DROP POLICY IF EXISTS "notices_delete" ON public.notices;
CREATE POLICY "notices_delete" ON public.notices FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 5) TEACHERS
DROP POLICY IF EXISTS "teachers_select" ON public.teachers;
CREATE POLICY "teachers_select" ON public.teachers FOR SELECT USING (true);
DROP POLICY IF EXISTS "teachers_insert" ON public.teachers;
CREATE POLICY "teachers_insert" ON public.teachers FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "teachers_update" ON public.teachers;
CREATE POLICY "teachers_update" ON public.teachers FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "teachers_delete" ON public.teachers;
CREATE POLICY "teachers_delete" ON public.teachers FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 6) STAFF
DROP POLICY IF EXISTS "staff_select" ON public.staff;
CREATE POLICY "staff_select" ON public.staff FOR SELECT USING (true);
DROP POLICY IF EXISTS "staff_insert" ON public.staff;
CREATE POLICY "staff_insert" ON public.staff FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "staff_update" ON public.staff;
CREATE POLICY "staff_update" ON public.staff FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "staff_delete" ON public.staff;
CREATE POLICY "staff_delete" ON public.staff FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 7) COMMITTEE MEMBERS
DROP POLICY IF EXISTS "committee_select" ON public.committee_members;
CREATE POLICY "committee_select" ON public.committee_members FOR SELECT USING (true);
DROP POLICY IF EXISTS "committee_insert" ON public.committee_members;
CREATE POLICY "committee_insert" ON public.committee_members FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "committee_update" ON public.committee_members;
CREATE POLICY "committee_update" ON public.committee_members FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "committee_delete" ON public.committee_members;
CREATE POLICY "committee_delete" ON public.committee_members FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 8) GALLERY ALBUMS
DROP POLICY IF EXISTS "gallery_select" ON public.gallery_albums;
CREATE POLICY "gallery_select" ON public.gallery_albums FOR SELECT USING (
    status = 'published' OR public.is_tenant_publisher(institution_id)
);
DROP POLICY IF EXISTS "gallery_insert" ON public.gallery_albums;
CREATE POLICY "gallery_insert" ON public.gallery_albums FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "gallery_update" ON public.gallery_albums;
CREATE POLICY "gallery_update" ON public.gallery_albums FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "gallery_delete" ON public.gallery_albums;
CREATE POLICY "gallery_delete" ON public.gallery_albums FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 9) DOWNLOADS
DROP POLICY IF EXISTS "downloads_select" ON public.downloads;
CREATE POLICY "downloads_select" ON public.downloads FOR SELECT USING (
    status = 'published' OR public.is_tenant_publisher(institution_id)
);
DROP POLICY IF EXISTS "downloads_insert" ON public.downloads;
CREATE POLICY "downloads_insert" ON public.downloads FOR INSERT WITH CHECK (public.is_tenant_publisher(institution_id));
DROP POLICY IF EXISTS "downloads_update" ON public.downloads;
CREATE POLICY "downloads_update" ON public.downloads FOR UPDATE USING (public.is_tenant_publisher(institution_id)) WITH CHECK (public.is_tenant_publisher(institution_id));
DROP POLICY IF EXISTS "downloads_delete" ON public.downloads;
CREATE POLICY "downloads_delete" ON public.downloads FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 10) EVENTS
DROP POLICY IF EXISTS "events_select" ON public.events;
CREATE POLICY "events_select" ON public.events FOR SELECT USING (
    status = 'published' OR public.is_tenant_publisher(institution_id)
);
DROP POLICY IF EXISTS "events_insert" ON public.events;
CREATE POLICY "events_insert" ON public.events FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "events_update" ON public.events;
CREATE POLICY "events_update" ON public.events FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "events_delete" ON public.events;
CREATE POLICY "events_delete" ON public.events FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 11) IMPORTANT LINKS
DROP POLICY IF EXISTS "links_select" ON public.important_links;
CREATE POLICY "links_select" ON public.important_links FOR SELECT USING (true);
DROP POLICY IF EXISTS "links_insert" ON public.important_links;
CREATE POLICY "links_insert" ON public.important_links FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "links_update" ON public.important_links;
CREATE POLICY "links_update" ON public.important_links FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "links_delete" ON public.important_links;
CREATE POLICY "links_delete" ON public.important_links FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 12) NAVIGATION MENUS
DROP POLICY IF EXISTS "menus_select" ON public.navigation_menus;
CREATE POLICY "menus_select" ON public.navigation_menus FOR SELECT USING (true);
DROP POLICY IF EXISTS "menus_insert" ON public.navigation_menus;
CREATE POLICY "menus_insert" ON public.navigation_menus FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "menus_update" ON public.navigation_menus;
CREATE POLICY "menus_update" ON public.navigation_menus FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "menus_delete" ON public.navigation_menus;
CREATE POLICY "menus_delete" ON public.navigation_menus FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 13) HOMEPAGE LAYOUTS
DROP POLICY IF EXISTS "homepage_select" ON public.homepage_layouts;
CREATE POLICY "homepage_select" ON public.homepage_layouts FOR SELECT USING (true);
DROP POLICY IF EXISTS "homepage_insert" ON public.homepage_layouts;
CREATE POLICY "homepage_insert" ON public.homepage_layouts FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "homepage_update" ON public.homepage_layouts;
CREATE POLICY "homepage_update" ON public.homepage_layouts FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "homepage_delete" ON public.homepage_layouts;
CREATE POLICY "homepage_delete" ON public.homepage_layouts FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 14) STUDENT STATISTICS
DROP POLICY IF EXISTS "stats_select" ON public.student_statistics;
CREATE POLICY "stats_select" ON public.student_statistics FOR SELECT USING (true);
DROP POLICY IF EXISTS "stats_insert" ON public.student_statistics;
CREATE POLICY "stats_insert" ON public.student_statistics FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "stats_update" ON public.student_statistics;
CREATE POLICY "stats_update" ON public.student_statistics FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "stats_delete" ON public.student_statistics;
CREATE POLICY "stats_delete" ON public.student_statistics FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 15) ACADEMIC HOLIDAYS
DROP POLICY IF EXISTS "holidays_select" ON public.academic_holidays;
CREATE POLICY "holidays_select" ON public.academic_holidays FOR SELECT USING (true);
DROP POLICY IF EXISTS "holidays_insert" ON public.academic_holidays;
CREATE POLICY "holidays_insert" ON public.academic_holidays FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "holidays_update" ON public.academic_holidays;
CREATE POLICY "holidays_update" ON public.academic_holidays FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "holidays_delete" ON public.academic_holidays;
CREATE POLICY "holidays_delete" ON public.academic_holidays FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 16) MEDIA ASSETS
DROP POLICY IF EXISTS "media_select" ON public.media_assets;
CREATE POLICY "media_select" ON public.media_assets FOR SELECT USING (
    public.is_tenant_member(institution_id)
);
DROP POLICY IF EXISTS "media_insert" ON public.media_assets;
CREATE POLICY "media_insert" ON public.media_assets FOR INSERT WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "media_update" ON public.media_assets;
CREATE POLICY "media_update" ON public.media_assets FOR UPDATE USING (public.is_tenant_editor(institution_id)) WITH CHECK (public.is_tenant_editor(institution_id));
DROP POLICY IF EXISTS "media_delete" ON public.media_assets;
CREATE POLICY "media_delete" ON public.media_assets FOR DELETE USING (public.is_tenant_admin(institution_id));

-- 17) AUDIT LOGS (Immutable: SELECT and INSERT only)
DROP POLICY IF EXISTS "audit_select" ON public.audit_logs;
CREATE POLICY "audit_select" ON public.audit_logs FOR SELECT USING (
    public.is_tenant_admin(institution_id)
);
DROP POLICY IF EXISTS "audit_insert" ON public.audit_logs;
CREATE POLICY "audit_insert" ON public.audit_logs FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND public.is_tenant_member(institution_id)
);
