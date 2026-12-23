import ListingForm from './ListingForm'

export default function PostListingPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-semibold font-heading text-primary mb-2">Post a listing</h1>
      <p className="text-muted mb-6">Tell students what you're selling or offering.</p>
      <ListingForm />
    </div>
  )
}
