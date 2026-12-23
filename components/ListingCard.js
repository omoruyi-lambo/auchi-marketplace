'use client'

export default function ListingCard({ listing }) {
  const truncateDescription = (text, maxLength = 120) => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + '...'
  }

  const formatWhatsAppNumber = (number) => {
    const cleaned = number.replace(/[^\d+]/g, '')
    if (!cleaned.startsWith('+')) {
      return cleaned.startsWith('0') ? '+234' + cleaned.slice(1) : '+' + cleaned
    }
    return cleaned
  }

  const getWhatsAppLink = (number) => {
    const formatted = formatWhatsAppNumber(number)
    const message = encodeURIComponent('Hi, I saw your listing on Auchi Marketplace')
    return `https://wa.me/${formatted}?text=${message}`
  }

  return (
    <div className="bg-white border border-gray-200 overflow-hidden hover:border-accent transition-colors">
      {/* Photo */}
      <div className="h-48 sm:h-52 bg-gray-100 flex items-center justify-center overflow-hidden">
        {listing.photo_url ? (
          <img
            src={listing.photo_url}
            alt={listing.name}
            className="w-full h-full object-cover rounded-t-lg"
          />
        ) : (
          <div className="text-muted text-4xl rounded-t-lg">📷</div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category Badge */}
        {listing.categories && (
          <span className="inline-block bg-category text-white text-xs px-2 py-1 mb-2">
            {listing.categories.name}
          </span>
        )}

        {/* Name with Verified Badge */}
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-lg font-semibold font-heading text-primary">
            {listing.name}
          </h3>
          {listing.is_verified && (
            <span className="text-accent text-sm font-medium" title="Verified">
              ✓
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-muted text-sm mb-3">
          {truncateDescription(listing.description)}
        </p>

        {/* Student Department */}
        {listing.student_department && (
          <p className="text-muted text-xs mb-3">
            {listing.student_department}
          </p>
        )}

        {/* WhatsApp Button */}
        <a
          href={getWhatsAppLink(listing.whatsapp_number)}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-accent text-white text-center py-3 px-4 hover:opacity-90 transition-opacity font-medium text-base min-h-[44px] flex items-center justify-center"
        >
          Contact on WhatsApp
        </a>
      </div>
    </div>
  )
}
