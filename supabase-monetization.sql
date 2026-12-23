-- Auchi Marketplace: accounts, listing expiry, paid featured listings, admin.
-- Run this ONCE in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query -> paste -> Run).
-- Safe to run again: statements replace old policies and skip existing columns.

-- =====================================================================
-- 1. PROFILES (one row per signed-up user)
-- =====================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Helper used by other policies. SECURITY DEFINER avoids RLS recursion.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = true
  );
$$;

DROP POLICY IF EXISTS "Users read own profile" ON profiles;
DROP POLICY IF EXISTS "Admins read all profiles" ON profiles;

CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Admins read all profiles"
  ON profiles FOR SELECT TO authenticated
  USING (public.is_admin());

GRANT SELECT ON TABLE profiles TO authenticated;

-- Create a profile row automatically when a user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for users that already signed up.
INSERT INTO public.profiles (id, email)
SELECT id, email FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- =====================================================================
-- 2. LISTINGS: owner, expiry (30 days), featured period
-- =====================================================================
ALTER TABLE listings ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT (now() + interval '30 days');
ALTER TABLE listings ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ;

UPDATE listings
SET expires_at = created_at + interval '30 days'
WHERE expires_at IS NULL;

-- Old open insert policy is removed. Only signed-in users can post.
DROP POLICY IF EXISTS "Allow public insert for listings" ON listings;
DROP POLICY IF EXISTS "Public insert access for listings" ON listings;
DROP POLICY IF EXISTS "Signed-in users insert own listings" ON listings;
DROP POLICY IF EXISTS "Owners delete own listings" ON listings;
DROP POLICY IF EXISTS "Admins update listings" ON listings;
DROP POLICY IF EXISTS "Admins delete listings" ON listings;

CREATE POLICY "Signed-in users insert own listings"
  ON listings FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Owners delete own listings"
  ON listings FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- Only admins can update listings (feature, verify). Sellers cannot
-- make their own listing featured because that is a paid action.
CREATE POLICY "Admins update listings"
  ON listings FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON TABLE listings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE listings TO authenticated;

-- =====================================================================
-- 3. STORAGE: only signed-in users upload photos, into their own folder
-- =====================================================================
DROP POLICY IF EXISTS "Public upload listing photos" ON storage.objects;
DROP POLICY IF EXISTS "Signed-in users upload listing photos" ON storage.objects;

CREATE POLICY "Signed-in users upload listing photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'listing-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Limit photo size (5MB) and file types on the bucket.
UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
WHERE id = 'listing-photos';

-- =====================================================================
-- 4. FEATURED PAYMENT REQUESTS (manual bank transfer, admin confirms)
-- =====================================================================
CREATE TABLE IF NOT EXISTS featured_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  days INTEGER NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  reference TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

ALTER TABLE featured_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users insert own feature requests" ON featured_requests;
DROP POLICY IF EXISTS "Users read own feature requests" ON featured_requests;
DROP POLICY IF EXISTS "Admins update feature requests" ON featured_requests;

CREATE POLICY "Users insert own feature requests"
  ON featured_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'submitted');

CREATE POLICY "Users read own feature requests"
  ON featured_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins update feature requests"
  ON featured_requests FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT, INSERT, UPDATE ON TABLE featured_requests TO authenticated;

-- =====================================================================
-- 5. MAKE YOURSELF ADMIN
-- 1) Sign up on the site (/login) with your email.
-- 2) Replace the email below with that email and run this line.
-- =====================================================================
UPDATE profiles
SET is_admin = true
WHERE email = 'you@example.com';
