# Bugfix Requirements Document

## Introduction

The marketplace listing submission flow sometimes fails with one of two errors: "new row violates row-level security policy" (during the listing INSERT) or "Failed to fetch" (a network/CORS/configuration failure on any Supabase operation). The root cause is a combination of database-side Row Level Security policy and grant misconfiguration on the `listings` table and the `listing-photos` Storage bucket, plus client-side error handling that does not surface the actual Supabase error to developers or give users actionable guidance. This fix makes the public MVP listing submission work for both anon and authenticated users while keeping RLS enabled, the anon key in the browser, and real Supabase data (no mocks).

## Bug Analysis

### Current Behavior (Defect)

The submission flow performs three Supabase operations in sequence — category SELECT, optional photo upload to the `listing-photos` Storage bucket, and listing INSERT — and each can fail opaquely.

1.1 WHEN an anon or authenticated user submits a valid listing form and the `listings` table is missing a working INSERT Row Level Security policy or INSERT table GRANT for the public role (policy absent, misconfigured, or shadowed by a conflicting policy) THEN the system rejects the new row with "new row violates row-level security policy" instead of creating the listing.

1.2 WHEN a user uploads a photo and the `listing-photos` Storage bucket is missing a working INSERT policy or GRANT for the public role (bucket missing, non-public, or upload policy absent) THEN the image upload fails and the listing is never created.

1.3 WHEN a network, CORS, or Supabase project configuration issue causes any Supabase operation (category loading, image upload, or listing insert) to fail with "Failed to fetch" THEN the system surfaces only the opaque "Failed to fetch" string to the user with no actionable guidance.

1.4 WHEN any Supabase operation fails THEN the system does not reliably log the complete Supabase error object (message and details) to the browser console during development, so the root cause is hard to diagnose.

### Expected Behavior (Correct)

2.1 WHEN an anon or authenticated user submits a valid listing form and the `listings` table has a working INSERT Row Level Security policy and INSERT table GRANT scoped to the public role THEN the system SHALL create the listing row and redirect to the homepage with a success message.

2.2 WHEN a user uploads a photo and the `listing-photos` Storage bucket has a working INSERT policy and GRANT for the public role THEN the system SHALL upload the file, obtain its public URL, and proceed to the listing insert.

2.3 WHEN a Supabase operation fails with "Failed to fetch" THEN the system SHALL display a user-facing error that names the likely cause (network connection or Supabase project URL) AND log the complete Supabase error to the browser console during development.

2.4 WHEN any Supabase operation (category loading, image upload, or listing insert) fails THEN the system SHALL log the actual Supabase error message to the browser console during development AND display a separate, operation-specific user-facing error message for that operation.

### Unchanged Behavior (Regression Prevention)

3.1 WHEN Supabase is not configured (missing `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) THEN the system SHALL CONTINUE TO show a configuration error message without crashing.

3.2 WHEN category loading fails THEN the system SHALL CONTINUE TO display the category error independently of the listing submission error.

3.3 WHEN the `listings` SELECT policy and GRANT are in place THEN the system SHALL CONTINUE TO allow public (anon and authenticated) read access to listings for the homepage.

3.4 WHEN a user submits a listing without a photo THEN the system SHALL CONTINUE TO create the listing with a null `photo_url`.

3.5 WHEN a listing is created successfully THEN the system SHALL CONTINUE TO redirect to the homepage with the "Listing created successfully!" success message.

3.6 WHEN Row Level Security is enabled on the `categories` and `listings` tables THEN the system SHALL CONTINUE TO keep RLS enabled and SHALL NOT disable RLS.

3.7 WHEN the client communicates with Supabase THEN the system SHALL CONTINUE TO use the anon key only and SHALL NOT use the service_role key in client-side code.

3.8 WHEN categories are needed THEN the system SHALL CONTINUE TO read real category rows from the Supabase `categories` table and SHALL NOT substitute mock data.

3.9 WHEN the form fields (name, category, description, whatsapp number, student department, optional photo) are submitted THEN the system SHALL CONTINUE TO map them to the existing `listings` columns without changing the form's user-visible behavior.
