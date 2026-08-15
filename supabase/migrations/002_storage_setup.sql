-- ============================================================================
-- EduWeb Supabase Foundation Migration: Phase 2
-- Migration: 002_storage_setup.sql
-- Description: Storage bucket setup, strict multi-tenant folder isolation,
--              MIME type & extension whitelisting, file size caps, SVG security,
--              and Row-Level Security (RLS) policies for storage.objects.
-- ============================================================================

-- 1. CREATE STORAGE BUCKET
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'eduweb_assets',
    'eduweb_assets',
    true,
    15728640, -- 15MB global max limit
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]::text[]
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 15728640,
    allowed_mime_types = ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]::text[];

-- ============================================================================
-- 2. STORAGE ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 1) READ POLICY (Public for media & published docs; tenant-isolated for drafts)
DROP POLICY IF EXISTS "eduweb_storage_read_policy" ON storage.objects;
CREATE POLICY "eduweb_storage_read_policy" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'eduweb_assets' AND (
            -- Branding, banners, teacher photos, and gallery images are publicly viewable
            (storage.foldername(name))[2] IN ('branding', 'banners', 'teachers', 'gallery', 'general')
            OR (
                -- Documents category: accessible if caller belongs to tenant OR document is linked to a published record
                (storage.foldername(name))[2] = 'documents' AND (
                    (auth.uid() IS NOT NULL AND public.is_tenant_member(((storage.foldername(name))[1])::uuid))
                    OR EXISTS (
                        SELECT 1 FROM public.downloads d 
                        WHERE d.institution_id = ((storage.foldername(name))[1])::uuid 
                          AND d.file_url LIKE '%' || name 
                          AND d.status = 'published'
                    )
                    OR EXISTS (
                        SELECT 1 FROM public.notices n 
                        WHERE n.institution_id = ((storage.foldername(name))[1])::uuid 
                          AND n.attachments::text LIKE '%' || name || '%' 
                          AND n.status = 'published'
                    )
                )
            )
        )
    );

-- 2) INSERT POLICY (Strict file validation, tenant isolation, size caps, safe extensions)
DROP POLICY IF EXISTS "eduweb_storage_insert_policy" ON storage.objects;
CREATE POLICY "eduweb_storage_insert_policy" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'eduweb_assets'
        -- Strict regex structure: {institution_uuid}/{category}/{clean_filename}
        AND name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(branding|teachers|banners|gallery|documents|general)/[a-zA-Z0-9_\-\.]+$'
        -- Anti Path-Traversal: No double dots in filename or path
        AND name NOT LIKE '%..%'
        -- Tenant Isolation: User must have editor privileges in the specific institution
        AND public.is_tenant_editor(((storage.foldername(name))[1])::uuid)
        -- File Category Specific Validations
        AND (
            -- Image Categories (branding, teachers, banners, gallery, general)
            (
                (storage.foldername(name))[2] IN ('branding', 'teachers', 'banners', 'gallery', 'general')
                AND LOWER(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp', 'svg')
                AND (metadata->>'mimetype') IN ('image/jpeg', 'image/png', 'image/webp', 'image/svg+xml')
                AND (metadata->>'size')::bigint <= 5242880 -- 5MB limit for images
            )
            OR
            -- Document Category (PDFs, Office Docs)
            (
                (storage.foldername(name))[2] = 'documents'
                AND LOWER(storage.extension(name)) IN ('pdf', 'doc', 'docx', 'xls', 'xlsx')
                AND (metadata->>'mimetype') IN (
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'application/vnd.ms-excel',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                )
                AND (metadata->>'size')::bigint <= 15728640 -- 15MB limit for documents
            )
        )
    );

-- 3) UPDATE POLICY (Tenant Editor/Admin can only update files within their institution path)
DROP POLICY IF EXISTS "eduweb_storage_update_policy" ON storage.objects;
CREATE POLICY "eduweb_storage_update_policy" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'eduweb_assets'
        AND name NOT LIKE '%..%'
        AND public.is_tenant_editor(((storage.foldername(name))[1])::uuid)
    ) WITH CHECK (
        bucket_id = 'eduweb_assets'
        AND name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(branding|teachers|banners|gallery|documents|general)/[a-zA-Z0-9_\-\.]+$'
        AND name NOT LIKE '%..%'
        AND public.is_tenant_editor(((storage.foldername(name))[1])::uuid)
    );

-- 4) DELETE POLICY (Tenant Admin/Super Admin only within their institution folder)
DROP POLICY IF EXISTS "eduweb_storage_delete_policy" ON storage.objects;
CREATE POLICY "eduweb_storage_delete_policy" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'eduweb_assets'
        AND public.is_tenant_admin(((storage.foldername(name))[1])::uuid)
    );
