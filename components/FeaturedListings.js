'use client'

import ListingCard from './ListingCard'

export default function FeaturedListings({ listings }) {
  if (!listings || listings.length === 0) return null

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-semibold font-heading text-primary mb-4">
        Featured listings
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {listings.map((listing) => (
          <div key={listing.id} className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-accent" />
            <ListingCard listing={listing} />
          </div>
        ))}
      </div>
    </section>
  )
}
