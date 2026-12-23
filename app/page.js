import { logSupabaseError, supabase } from '@/lib/supabaseClient'
import HomePage from './HomePage'

// New listings must show immediately. Without this, Next.js caches the
// Supabase response and new listings do not appear on the home page.
export const dynamic = 'force-dynamic'

export default async function Home() {
  let listings = []
  let categories = []

  if (supabase) {
    const { data: listingsData, error: listingsError } = await supabase
      .from('listings')
      .select(`
        *,
        categories (
          id,
          name
        )
      `)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })

    if (listingsError) logSupabaseError('listing loading', listingsError)

    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('id, name')
      .order('name')

    if (categoriesError) logSupabaseError('category loading', categoriesError)

    listings = listingsData || []
    categories = categoriesData || []
  }

  return <HomePage listings={listings} categories={categories} />
}
