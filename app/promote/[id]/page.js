'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase, logSupabaseError } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'
import {
  FEATURED_PLANS,
  formatDate,
  formatNaira,
  getPaymentDetails,
  isFeaturedNow,
  isPaymentConfigured,
} from '@/lib/plans'

const STATUS_LABELS = {
  submitted: 'Waiting for confirmation',
  approved: 'Confirmed',
  rejected: 'Rejected',
}

export default function PromotePage() {
  const params = useParams()
  const listingId = params?.id
  const { user, loading } = useAuth()

  const [listing, setListing] = useState(null)
  const [requests, setRequests] = useState([])
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectedDays, setSelectedDays] = useState(FEATURED_PLANS[0].days)
  const [reference, setReference] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const payment = getPaymentDetails()
  const paymentReady = isPaymentConfigured()

  const loadData = useCallback(async () => {
    if (!supabase || !listingId) return
    setFetching(true)
    setError('')

    const [listingRes, requestsRes] = await Promise.all([
      supabase
        .from('listings')
        .select('*, categories(id, name)')
        .eq('id', listingId)
        .maybeSingle(),
      supabase
        .from('featured_requests')
        .select('*')
        .eq('listing_id', listingId)
        .order('created_at', { ascending: false }),
    ])

    if (listingRes.error) {
      logSupabaseError('promote listing loading', listingRes.error)
      setError(listingRes.error.message || 'We could not load this listing.')
    } else {
      setListing(listingRes.data)
    }

    if (!requestsRes.error) {
      setRequests(requestsRes.data || [])
    }

    setFetching(false)
  }, [listingId])

  useEffect(() => {
    if (!loading) loadData()
  }, [loading, loadData])

  const plan = FEATURED_PLANS.find((item) => item.days === selectedDays) || FEATURED_PLANS[0]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!reference.trim()) {
      setError('Enter the payment reference or the sender name you used.')
      return
    }

    setSubmitting(true)

    const { error: insertError } = await supabase
      .from('featured_requests')
      .insert({
        listing_id: listing.id,
        user_id: user.id,
        days: plan.days,
        amount: plan.price,
        reference: reference.trim(),
        status: 'submitted',
      })

    if (insertError) {
      logSupabaseError('featured request insert', insertError)
      setError(insertError.message || 'We could not submit your payment details.')
    } else {
      setReference('')
      setMessage('Payment submitted. We will confirm it and feature your listing shortly.')
      loadData()
    }

    setSubmitting(false)
  }

  if (loading || fetching) {
    return <p className="text-muted max-w-2xl mx-auto px-4 py-12">Loading...</p>
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-3">
          Feature a listing
        </h1>
        <p className="text-muted mb-6">Sign in to feature your listing.</p>
        <Link
          href={`/login?next=/promote/${listingId}`}
          className="inline-block bg-accent text-white px-6 py-3 font-medium hover:opacity-90 transition-opacity"
        >
          Sign in
        </Link>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold font-heading text-primary mb-3">Listing not found</h1>
        {error && <p className="text-red-600 mb-4">{error}</p>}
        <Link href="/my-listings" className="text-accent hover:underline">
          Back to my listings
        </Link>
      </div>
    )
  }

  if (listing.user_id !== user.id) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold font-heading text-primary mb-3">Not your listing</h1>
        <p className="text-muted mb-6">You can only feature listings that you posted.</p>
        <Link href="/my-listings" className="text-accent hover:underline">
          Back to my listings
        </Link>
      </div>
    )
  }

  const featured = isFeaturedNow(listing)

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-1">
        Feature a listing
      </h1>
      <p className="text-sm text-muted mb-6">
        Featured listings appear at the top of the home page in their own row.
      </p>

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

      {/* Listing summary */}
      <div className="bg-white border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h2 className="text-lg font-semibold font-heading text-primary">{listing.name}</h2>
          {featured && (
            <span className="bg-accent text-white text-xs px-2 py-1">Featured</span>
          )}
        </div>
        <p className="text-muted text-xs">
          {listing.categories?.name || 'Uncategorised'}
          {featured && listing.featured_until
            ? ` · Featured until ${formatDate(listing.featured_until)}`
            : ''}
        </p>
      </div>

      {/* Plans */}
      <h2 className="text-lg font-semibold font-heading text-primary mb-3">Choose a plan</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {FEATURED_PLANS.map((item) => (
          <button
            key={item.days}
            type="button"
            onClick={() => setSelectedDays(item.days)}
            className={`text-left p-4 border-2 bg-white transition-colors ${
              selectedDays === item.days
                ? 'border-accent'
                : 'border-gray-300 hover:border-accent'
            }`}
          >
            <p className="text-sm text-muted mb-1">{item.days} days</p>
            <p className="text-2xl font-semibold font-heading text-primary">
              {formatNaira(item.price)}
            </p>
          </button>
        ))}
      </div>

      {/* Payment instructions */}
      <h2 className="text-lg font-semibold font-heading text-primary mb-3">How to pay</h2>
      {paymentReady ? (
        <div className="bg-white border border-gray-200 p-4 mb-6 space-y-2">
          <p className="text-sm text-muted">Transfer the amount for your chosen plan to:</p>
          <p className="text-primary">
            <span className="text-muted text-sm">Bank: </span>{payment.bankName}
          </p>
          <p className="text-primary">
            <span className="text-muted text-sm">Account name: </span>{payment.accountName}
          </p>
          <p className="text-primary">
            <span className="text-muted text-sm">Account number: </span>
            <span className="font-semibold">{payment.accountNumber}</span>
          </p>
          <p className="text-sm text-muted pt-2 border-t border-gray-200">
            Use your listing name or phone number as the transfer note. Amount: <span className="text-primary font-medium">{formatNaira(plan.price)}</span> for {plan.days} days.
          </p>
        </div>
      ) : (
        <div className="bg-background border border-gray-300 text-primary px-4 py-3 mb-6 text-sm">
          Payment details are not set yet. Please contact the site admin to feature your listing.
        </div>
      )}

      {paymentReady && (
        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 p-4 mb-8 space-y-4">
          <div>
            <label htmlFor="reference" className="block text-sm font-medium text-primary mb-2">
              Payment reference or sender name *
            </label>
            <input
              id="reference"
              type="text"
              required
              maxLength={120}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Example: TRF123456 or Ada Obi"
              className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
            />
            <p className="text-xs text-muted mt-2">
              After you transfer, enter the reference here. The admin will confirm your payment and feature your listing.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-accent text-white py-3 px-4 font-medium hover:opacity-90 disabled:opacity-50 min-h-[44px]"
          >
            {submitting ? 'Submitting...' : `I have paid ${formatNaira(plan.price)}`}
          </button>
        </form>
      )}

      {requests.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold font-heading text-primary mb-3">Your payments</h2>
          <div className="space-y-2">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white border border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm text-primary">
                    {request.days} days · {formatNaira(request.amount)} · Ref: {request.reference}
                  </p>
                  <p className="text-xs text-muted">{formatDate(request.created_at)}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 ${
                    request.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : request.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-200 text-primary'
                  }`}
                >
                  {STATUS_LABELS[request.status] || request.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <Link href="/my-listings" className="text-accent hover:underline">
          Back to my listings
        </Link>
      </div>
    </div>
  )
}
