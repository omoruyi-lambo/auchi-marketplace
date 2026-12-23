import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-background border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          {/* Brand */}
          <div className="text-center md:text-left">
            <h3 className="text-lg font-semibold font-heading text-primary mb-1">
              Auchi Marketplace
            </h3>
            <p className="text-muted text-sm">
              Buy and sell around Auchi Poly.
            </p>
          </div>

          {/* Links */}
          <nav className="flex space-x-6">
            <Link href="/" className="text-muted hover:text-accent text-sm transition-colors">
              Home
            </Link>
            <Link href="/post" className="text-muted hover:text-accent text-sm transition-colors">
              Post a Listing
            </Link>
            <Link href="/my-listings" className="text-muted hover:text-accent text-sm transition-colors">
              My Listings
            </Link>
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-6 pt-6 border-t border-gray-200 text-center">
          <p className="text-muted text-xs">
            © {new Date().getFullYear()} Auchi Marketplace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
