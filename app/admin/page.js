'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, logSupabaseError } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'
import { formatDate, formatNaira, isExpired, isFeaturedNow } from '@/lib/plans'

const DAY_MS = 24 * 60 * 60 * 1000

export default function AdminPage() {
  const { user, loading, isAdmin } = useAuth()

  const [listings, setListings] = useState([])
  const [requests, setRequests] = useState([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [tab, setTab] = useState('requests')

  const loadData = useCallback(async () => {
    if (!supabase || !user || !isAdmin) return
    setFetching(true)
    setError('')

    const [listingsRes, requestsRes] = await Promise.all([
      supabase
        .from('listings')
        .select('*, categories(id, name)')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('featured_requests')
        .select('*, listings(id, name, whatsapp_number, is_featured, featured_until)')
        .order('created_at', { ascending: false }),
    ])

    if (listingsRes.error) {
      logSupabaseError('admin listings loading', listingsRes.error)
      setError(listingsRes.error.message || 'We could not load listings.')
    } else {
      setListings(listingsRes.data || [])
    }

    if (requestsRes.error) {
      logSupabaseError('admin requests loading', requestsRes.error)
      setError(
        requestsRes.error.message ||
          'We could not load payment requests. Did you run supabase-monetization.sql?'
      )
      setRequests([])
    } else {
      setRequests(requestsRes.data || [])
    }

    setFetching(false)
  }, [user, isAdmin])

  useEffect(() => {
    if (!loading) loadData()
  }, [loading, loadData])

  const approveRequest = async (request) => {
    setBusyKey(request.id)
    setError('')
    setMessage('')

    const featuredUntil = new Date(Date.now() + request.days * DAY_MS).toISOString()

    const { error: listingError } = await supabase
      .from('listings')
      .update({ is_featured: true, featured_until: featuredUntil })
      .eq('id', request.listing_id)

    if (listingError) {
      setError(listingError.message || 'Could not update the listing.')
      setBusyKey('')
      return
    }

    const { error: requestError } = await supabase
      .from('featured_requests')
      .update({ status: 'approved', reviewed_at: new Date().toISOString() })
      .eq('id', request.id)

    if (requestError) {
      setError(requestError.message || 'Could not update the payment request.')
    } else {
      setMessage(`Payment confirmed. Listing is featured for ${request.days} days.`)
      loadData()
    }
    setBusyKey('')
  }

  const rejectRequest = async (request) => {
    if (!window.confirm('Reject this payment request?')) return
    setBusyKey(request.id)
    setError('')
    setMessage('')

    const { error: requestError } = await supabase
      .from('featured_requests')
      .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
      .eq('id', request.id)

    if (requestError) {
      setError(requestError.message || 'Could not reject this request.')
    } else {
      setMessage('Request rejected.')
      loadData()
    }
    setBusyKey('')
  }

  const setFeatured = async (listing, days) => {
    setBusyKey(listing.id)
    setError('')
    setMessage('')

    const update = days > 0
      ? {
          is_featured: true,
          featured_until: new Date(Date.now() + days * DAY_MS).toISOString(),
        }
      : { is_featured: false, featured_until: null }

    const { error: updateError } = await supabase
      .from('listings')
      .update(update)
      .eq('id', listing.id)

    if (updateError) {
      setError(updateError.message || 'Could not update this listing.')
    } else {
      setMessage(
        days > 0
          ? `"${listing.name}" is now featured for ${days} days.`
          : `"${listing.name}" is no longer featured.`
      )
      loadData()
    }
    setBusyKey('')
  }

  const toggleVerified = async (listing) => {
    setBusyKey(listing.id)
    setError('')
    setMessage('')

    const { error: updateError } = await supabase
      .from('listings')
      .update({ is_verified: !listing.is_verified })
      .eq('id', listing.id)

    if (updateError) {
      setError(updateError.message || 'Could not update this listing.')
    } else {
      setMessage(
        listing.is_verified
          ? `"${listing.name}" is no longer verified.`
          : `"${listing.name}" is now verified.`
      )
      loadData()
    }
    setBusyKey('')
  }

  const deleteListing = async (listing) => {
    if (!window.confirm(`Delete "${listing.name}"? This cannot be undone.`)) return
    setBusyKey(listing.id)
    setError('')
    setMessage('')

    const { error: deleteError } = await supabase
      .from('listings')
      .delete()
      .eq('id', listing.id)

    if (deleteError) {
      setError(deleteError.message || 'Could not delete this listing.')
    } else {
      setMessage('Listing deleted.')
      loadData()
    }
    setBusyKey('')
  }

  if (loading) {
    return <p className="text-muted max-w-4xl mx-auto px-4 py-12">Checking your account...</p>
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-3">Admin</h1>
        <p className="text-muted mb-6">Sign in with an admin account to open this page.</p>
        <Link
          href="/login?next=/admin"
          className="inline-block bg-accent text-white px-6 py-3 font-medium hover:opacity-90 transition-opacity"
        >
          Sign in
        </Link>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-3">Admin</h1>
        <p className="text-muted mb-2">
          This account ({user.email}) is not an admin.
        </p>
        <p className="text-sm text-muted mb-6">
          To make an account admin, run the last line of supabase-monetization.sql with your email.
        </p>
        <Link href="/" className="text-accent hover:underline">Back to home</Link>
      </div>
    )
  }

  const pendingRequests = requests.filter((request) => request.status === 'submitted')

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-1">Admin</h1>
      <p className="text-sm text-muted mb-6">Confirm payments, feature listings, verify sellers and remove spam.</p>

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

      <div className="flex border border-gray-300 mb-6 bg-white max-w-md">
        <button
          type="button"
          onClick={() => setTab('requests')}
          className={`flex-1 py-3 text-sm font-medium ${
            tab === 'requests' ? 'bg-accent text-white' : 'text-primary hover:bg-gray-50'
          }`}
        >
          Payments ({pendingRequests.length} pending)
        </button>
        <button
          type="button"
          onClick={() => setTab('listings')}
          className={`flex-1 py-3 text-sm font-medium ${
            tab === 'listings' ? 'bg-accent text-white' : 'text-primary hover:bg-gray-50'
          }`}
        >
          Listings ({listings.length})
        </button>
      </div>

      {fetching ? (
        <p className="text-muted">Loading...</p>
      ) : tab === 'requests' ? (
        requests.length === 0 ? (
          <p className="text-muted">No payment requests yet.</p>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => (
              <div key={request.id} className="bg-white border border-gray-200 p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                  <div>
                    <p className="font-medium text-primary">
                      {request.listings?.name || 'Listing removed'}
                    </p>
                    <p className="text-sm text-muted">
                      {request.days} days · {formatNaira(request.amount)} · Ref: {request.reference}
                    </p>
                    <p className="text-xs text-muted">
                      Submitted {formatDate(request.created_at)}
                      {request.listings?.whatsapp_number ? ` · WhatsApp ${request.listings.whatsapp_number}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs px-2 py-1 h-fit ${
                        request.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : request.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-200 text-primary'
                      }`}
                    >
                      {request.status}
                    </span>
                    {request.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => approveRequest(request)}
                          disabled={busyKey === request.id}
                          className="bg-accent text-white px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
                        >
                          Confirm payment
                        </button>
                        <button
                          onClick={() => rejectRequest(request)}
                          disabled={busyKey === request.id}
                          className="border border-red-300 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : listings.length === 0 ? (
        <p className="text-muted">No listings yet.</p>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => {
            const expired = isExpired(listing)
            const featured = isFeaturedNow(listing)
            return (
              <div key={listing.id} className="bg-white border border-gray-200 p-4">
                <div className="flex flex-col lg:flex-row lg:justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-medium text-primary">{listing.name}</p>
                      {featured && (
                        <span className="bg-accent text-white text-xs px-2 py-1">Featured</span>
                      )}
                      {listing.is_verified && (
                        <span className="bg-category text-white text-xs px-2 py-1">Verified</span>
                      )}
                      {expired && (
                        <span className="bg-gray-200 text-primary text-xs px-2 py-1">Expired</span>
                      )}
                    </div>
                    <p className="text-xs text-muted">
                      {listing.categories?.name || 'Uncategorised'}
                      {' · '}WhatsApp {listing.whatsapp_number}
                      {listing.user_id ? ` · Owner ${listing.user_id.slice(0, 8)}` : ' · No owner'}
                      {listing.featured_until && featured ? ` · Featured until ${formatDate(listing.featured_until)}` : ''}
                    </p>
                    <p className="text-sm text-muted mt-1 line-clamp-2">{listing.description}</p>
                  </div>

                  <div className="flex flex-wrap items-start gap-2 flex-shrink-0">
                    <button
                      onClick={() => setFeatured(listing, 7)}
                      disabled={busyKey === listing.id}
                      className="border border-gray-300 bg-white text-primary px-3 py-2 text-xs font-medium hover:border-accent disabled:opacity-50"
                    >
                      Feature 7d
                    </button>
                    <button
                      onClick={() => setFeatured(listing, 30)}
                      disabled={busyKey === listing.id}
                      className="border border-gray-300 bg-white text-primary px-3 py-2 text-xs font-medium hover:border-accent disabled:opacity-50"
                    >
                      Feature 30d
                    </button>
                    {featured && (
                      <button
                        onClick={() => setFeatured(listing, 0)}
                        disabled={busyKey === listing.id}
                        className="border border-gray-300 bg-white text-primary px-3 py-2 text-xs font-medium hover:border-accent disabled:opacity-50"
                      >
                        Unfeature
                      </button>
                    )}
                    <button
                      onClick={() => toggleVerified(listing)}
                      disabled={busyKey === listing.id}
                      className="border border-gray-300 bg-white text-primary px-3 py-2 text-xs font-medium hover:border-accent disabled:opacity-50"
                    >
                      {listing.is_verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      onClick={() => deleteListing(listing)}
                      disabled={busyKey === listing.id}
                      className="border border-red-300 bg-white text-red-600 px-3 py-2 text-xs font-medium hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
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
