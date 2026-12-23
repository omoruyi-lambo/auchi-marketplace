'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { useAuth } from './AuthProvider'

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, loading, isAdmin, signOut } = useAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    setMobileMenuOpen(false)
    await signOut()
    router.push('/')
    router.refresh()
  }

  const closeMenu = () => setMobileMenuOpen(false)

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/post', label: 'Post a Listing' },
    ...(user ? [{ href: '/my-listings', label: 'My Listings' }] : []),
    ...(user && isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ]

  return (
    <header className="bg-background border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <h1 className="text-xl sm:text-2xl font-semibold font-heading text-primary">
              Auchi Marketplace
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-primary hover:text-accent font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {!loading && user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <span className="text-xs text-muted max-w-[160px] truncate" title={user.email}>
                  {user.email}
                </span>
                <button
                  onClick={handleSignOut}
                  className="text-primary hover:text-accent font-medium transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : !loading ? (
              <Link
                href="/login"
                className="bg-accent text-white px-4 py-2 font-medium hover:opacity-90 transition-opacity"
              >
                Sign in
              </Link>
            ) : null}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-primary hover:text-accent transition-colors"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-background">
          <nav className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-primary hover:text-accent font-medium transition-colors py-2"
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ))}
            {!loading && user ? (
              <>
                <p className="text-xs text-muted pt-2 border-t border-gray-200 break-all">
                  Signed in as {user.email}
                </p>
                <button
                  onClick={handleSignOut}
                  className="block text-primary hover:text-accent font-medium transition-colors py-2"
                >
                  Sign out
                </button>
              </>
            ) : !loading ? (
              <Link
                href="/login"
                className="block bg-accent text-white text-center px-4 py-3 font-medium hover:opacity-90 transition-opacity"
                onClick={closeMenu}
              >
                Sign in
              </Link>
            ) : null}
          </nav>
        </div>
      )}
    </header>
  )
}
