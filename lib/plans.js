export const FEATURED_PLANS = [
  { days: 7, price: 200 },
  { days: 30, price: 500 },
]

export const LISTING_LIFETIME_DAYS = 30

export function formatNaira(amount) {
  return '₦' + Number(amount).toLocaleString('en-NG')
}

export function getPaymentDetails() {
  return {
    bankName: process.env.NEXT_PUBLIC_BANK_NAME || '',
    accountName: process.env.NEXT_PUBLIC_ACCOUNT_NAME || '',
    accountNumber: process.env.NEXT_PUBLIC_ACCOUNT_NUMBER || '',
  }
}

export function isPaymentConfigured() {
  const details = getPaymentDetails()
  return Boolean(details.bankName && details.accountName && details.accountNumber)
}

export function isFeaturedNow(listing) {
  if (!listing?.is_featured) return false
  if (listing.featured_until && new Date(listing.featured_until).getTime() <= Date.now()) {
    return false
  }
  return true
}

export function isExpired(listing) {
  return Boolean(listing?.expires_at && new Date(listing.expires_at).getTime() <= Date.now())
}

export function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
