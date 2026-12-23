'use client'

import Link from 'next/link'

export default function EmptyState({ message, submessage, showPostButton = false }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="text-muted text-5xl mb-4">📦</div>
      <h3 className="text-xl font-semibold font-heading text-primary mb-2">
        {message}
      </h3>
      {submessage && (
        <p className="text-muted mb-6 max-w-md mx-auto">
          {submessage}
        </p>
      )}
      {showPostButton && (
        <Link
          href="/post"
          className="inline-block bg-accent text-white px-6 py-3 hover:opacity-90 transition-opacity font-medium min-h-[44px] flex items-center justify-center"
        >
          Post a Listing
        </Link>
      )}
    </div>
  )
}
