'use client'

import ListingCard from './ListingCard'

export default function ListingGrid({ listings, title }) {
  if (listings.length === 0) return null

  return (
    <section>
      {title && (
        <h2 className="text-2xl font-semibold font-heading text-primary mb-4">
          {title}
        </h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </section>
  )
}
