'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { supabase, logSupabaseError } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'
import { formatDate, formatNaira, isExpired, isFeaturedNow, FEATURED_PLANS } from '@/lib/plans'

export default function MyListings() {
  const { user, loading } = useAuth()
  const searchParams = useSearchParams()
  const success = searchParams.get('success')

  const [listings, setListings] = useState([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(success || '')
  const [busyId, setBusyId] = useState('')

  const loadListings = useCallback(async () => {
    if (!supabase || !user) return
    setFetching(true)
    setError('')

    const { data, error: queryError } = await supabase
      .from('listings')
      .select('*, categories(id, name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (queryError) {
      logSupabaseError('my listings loading', queryError)
      setError(queryError.message || 'We could not load your listings.')
    } else {
      setListings(data || [])
    }
    setFetching(false)
  }, [user])

  useEffect(() => {
    if (!loading) loadListings()
  }, [loading, loadListings])

  const handleDelete = async (listing) => {
    if (!window.confirm(`Delete "${listing.name}"? This cannot be undone.`)) return
    setBusyId(listing.id)
    setError('')
    setMessage('')

    const { error: deleteError } = await supabase
      .from('listings')
      .delete()
      .eq('id', listing.id)

    if (deleteError) {
      setError(deleteError.message || 'We could not delete this listing.')
    } else {
      setListings((current) => current.filter((item) => item.id !== listing.id))
      setMessage('Listing deleted.')
    }
    setBusyId('')
  }

  if (loading) {
    return <p className="text-muted py-8">Checking your account...</p>
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-3">
          My listings
        </h1>
        <p className="text-muted mb-6">Sign in to see your listings and feature them.</p>
        <Link
          href="/login?next=/my-listings"
          className="inline-block bg-accent text-white px-6 py-3 font-medium hover:opacity-90 transition-opacity"
        >
          Sign in
        </Link>
      </div>
    )
  }

  const cheapestPlan = FEATURED_PLANS[0]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-1">
            My listings
          </h1>
          <p className="text-muted text-sm break-all">{user.email}</p>
        </div>
        <Link
          href="/post"
          className="inline-block bg-accent text-white px-5 py-3 font-medium text-center hover:opacity-90 transition-opacity"
        >
          Post a new listing
        </Link>
      </div>

      {message && (
        <div className="bg-background border border-accent text-accent px-4 py-3 mb-4">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-background border border-red-500 text-red-500 px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {fetching ? (
        <p className="text-muted">Loading your listings...</p>
      ) : listings.length === 0 ? (
        <div className="text-center py-16 px-4 border border-gray-200 bg-white">
          <div className="text-muted text-5xl mb-4">📦</div>
          <h2 className="text-xl font-semibold font-heading text-primary mb-2">
            You have no listings yet
          </h2>
          <p className="text-muted mb-6">Post your first item and sell to students around Auchi Poly.</p>
          <Link
            href="/post"
            className="inline-block bg-accent text-white px-6 py-3 font-medium hover:opacity-90 transition-opacity"
          >
            Post a listing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((listing) => {
            const expired = isExpired(listing)
            const featured = isFeaturedNow(listing)
            return (
              <div key={listing.id} className="bg-white border border-gray-200 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-32 h-32 bg-gray-100 flex-shrink-0 overflow-hidden">
                    {listing.photo_url ? (
                      <img
                        src={listing.photo_url}
                        alt={listing.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted text-3xl">
                        📷
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h2 className="text-lg font-semibold font-heading text-primary">
                        {listing.name}
                      </h2>
                      {featured && (
                        <span className="bg-accent text-white text-xs px-2 py-1">Featured</span>
                      )}
                      {expired ? (
                        <span className="bg-gray-200 text-primary text-xs px-2 py-1">Expired</span>
                      ) : (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1">Active</span>
                      )}
                    </div>

                    <p className="text-muted text-xs mb-2">
                      {listing.categories?.name || 'Uncategorised'}
                      {listing.expires_at ? ` · Expires ${formatDate(listing.expires_at)}` : ''}
                      {featured && listing.featured_until ? ` · Featured until ${formatDate(listing.featured_until)}` : ''}
                    </p>

                    <p className="text-muted text-sm mb-3 line-clamp-2">{listing.description}</p>

                    <div className="flex flex-wrap gap-2">
                      {!expired && (
                        <Link
                          href={`/promote/${listing.id}`}
                          className="bg-accent text-white px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          {featured ? 'Extend featuring' : `Feature for ${formatNaira(cheapestPlan.price)}`}
                        </Link>
                      )}
                      <a
                        href={`https://wa.me/${listing.whatsapp_number.replace(/[^\d+]/g, '').replace(/^0/, '+234')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-gray-300 bg-white text-primary px-4 py-2 text-sm font-medium hover:border-accent transition-colors"
                      >
                        WhatsApp link
                      </a>
                      <button
                        onClick={() => handleDelete(listing)}
                        disabled={busyId === listing.id}
                        className="border border-red-300 bg-white text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {busyId === listing.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
