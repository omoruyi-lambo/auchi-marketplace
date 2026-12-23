'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import SearchBar from '@/components/SearchBar'
import CategoryFilter from '@/components/CategoryFilter'
import FeaturedListings from '@/components/FeaturedListings'
import ListingGrid from '@/components/ListingGrid'
import EmptyState from '@/components/EmptyState'
import LoadingSkeleton from '@/components/LoadingSkeleton'
import { isExpired, isFeaturedNow } from '@/lib/plans'

export default function HomePage({ listings, categories }) {
  const searchParams = useSearchParams()
  const success = searchParams.get('success')

  const [selectedCategory, setSelectedCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // Hide expired listings and listings whose featured period has ended.
  const activeListings = useMemo(() => {
    return listings.filter((listing) => !isExpired(listing))
  }, [listings])

  const filteredListings = useMemo(() => {
    return activeListings.filter((listing) => {
      const matchesCategory = !selectedCategory || listing.category_id === selectedCategory
      const matchesSearch = !searchQuery ||
        listing.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.description.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [activeListings, selectedCategory, searchQuery])

  const featuredListings = useMemo(() => {
    return activeListings.filter((listing) => isFeaturedNow(listing))
  }, [activeListings])

  const regularListings = useMemo(() => {
    return filteredListings.filter((listing) => !isFeaturedNow(listing))
  }, [filteredListings])

  const handleClearSearch = () => {
    setSearchQuery('')
  }

  // Loading state
  if (!listings.length && !categories.length) {
    return <LoadingSkeleton />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Success Message */}
      {success && (
        <div className="bg-background border border-accent text-accent px-4 py-3 rounded mb-6">
          {success}
        </div>
      )}

      {/* Hero Section */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-semibold font-heading text-primary mb-2">
          Auchi Marketplace
        </h1>
        <p className="text-muted mb-6 max-w-2xl">
          Buy and sell around Auchi Poly. Discover products and services from students around Auchi Polytechnic.
        </p>

        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={handleClearSearch}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            href="/post"
            className="inline-block bg-accent text-white px-5 py-3 font-medium hover:opacity-90 transition-opacity"
          >
            Post a listing — free
          </Link>
          <Link
            href="/my-listings"
            className="text-accent hover:underline text-sm font-medium"
          >
            Feature your listing from ₦200 to reach more buyers
          </Link>
        </div>
      </div>

      {/* Category Filters */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold font-heading text-primary mb-3">
          Categories
        </h2>
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </div>

      {/* Featured Listings */}
      {!selectedCategory && !searchQuery && featuredListings.length > 0 && (
        <FeaturedListings listings={featuredListings} />
      )}

      {/* Latest Listings */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold font-heading text-primary mb-4">
          Latest listings
        </h2>
        
        {regularListings.length === 0 && featuredListings.length === 0 ? (
          <EmptyState
            message="No listings yet"
            submessage="Be the first student to post something on Auchi Marketplace."
            showPostButton={true}
          />
        ) : regularListings.length === 0 ? (
          <EmptyState
            message="No listings found"
            submessage="Try another search or browse a different category."
          />
        ) : (
          <ListingGrid listings={regularListings} />
        )}
      </div>
    </div>
  )
}
