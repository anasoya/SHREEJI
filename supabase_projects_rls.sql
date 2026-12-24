-- Run this in the Supabase SQL Editor for the project database.
-- This allows the app to read/write the ERP tables while the project is being developed.
-- For production, replace this with stricter admin-only policies later.

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT table_schema, table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN (
              'business_settings',
              'profiles',
              'clients',
              'enquiries',
              'enquiry_files',
              'products',
              'categories',
              'quotations',
              'quotation_items',
              'orders',
              'order_items',
              'projects',
              'project_tasks',
              'payments',
              'invoices',
              'invoice_items',
              'expenses',
              'vendors',
              'followups',
              'notifications'
          )
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.table_name);
    END LOOP;
END $$;

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT table_schema, table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN (
              'business_settings',
              'profiles',
              'clients',
              'enquiries',
              'enquiry_files',
              'products',
              'categories',
              'quotations',
              'quotation_items',
              'orders',
              'order_items',
              'projects',
              'project_tasks',
              'payments',
              'invoices',
              'invoice_items',
              'expenses',
              'vendors',
              'followups',
              'notifications'
          )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', 'Public users can manage ' || r.table_name, r.table_name);
        EXECUTE format(
            'CREATE POLICY %I ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);',
            'Public users can manage ' || r.table_name,
            r.table_name
        );
    END LOOP;
END $$;
