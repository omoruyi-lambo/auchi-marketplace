-- Public MVP setup: keep RLS enabled and grant only the intended public access.
-- The client uses the anon key; never use a service_role key in browser code.

-- Step 1: Ensure RLS is enabled
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Step 2: Replace the table policies
DROP POLICY IF EXISTS "Public read access for categories" ON categories;
DROP POLICY IF EXISTS "Public read access for listings" ON listings;
DROP POLICY IF EXISTS "Allow public insert for listings" ON listings;
DROP POLICY IF EXISTS "Public insert access for listings" ON listings;

CREATE POLICY "Public read access for categories"
  ON categories FOR SELECT TO public USING (true);

CREATE POLICY "Public read access for listings"
  ON listings FOR SELECT TO public USING (true);

CREATE POLICY "Allow public insert for listings"
  ON listings FOR INSERT TO public WITH CHECK (true);

-- Table grants are required in addition to RLS policies. The public policies
-- above apply to both anon and authenticated roles.
GRANT SELECT ON TABLE categories TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE listings TO anon, authenticated;

-- Step 3: Update listings table to match form fields
ALTER TABLE listings 
DROP COLUMN IF EXISTS seller_name,
DROP COLUMN IF EXISTS contact_info,
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT,
ADD COLUMN IF NOT EXISTS student_department TEXT;

-- Step 4: Make whatsapp_number required (only if column exists and has no null values)
DO $$
BEGIN
  -- Check if there are any NULL values first
  IF NOT EXISTS (SELECT 1 FROM listings WHERE whatsapp_number IS NULL) THEN
    ALTER TABLE listings ALTER COLUMN whatsapp_number SET NOT NULL;
  END IF;
END $$;

-- Step 4: Make the listing photo bucket public so getPublicUrl() works.
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-photos', 'listing-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Step 5: Allow the public MVP to upload and read listing photos.
DROP POLICY IF EXISTS "Public upload listing photos" ON storage.objects;
DROP POLICY IF EXISTS "Public read listing photos" ON storage.objects;

CREATE POLICY "Public upload listing photos"
  ON storage.objects FOR INSERT TO public
  WITH CHECK (bucket_id = 'listing-photos');

CREATE POLICY "Public read listing photos"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'listing-photos');

GRANT INSERT, SELECT ON TABLE storage.objects TO anon, authenticated;
