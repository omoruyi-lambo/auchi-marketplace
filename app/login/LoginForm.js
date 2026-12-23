'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageCircle,
  Sparkles,
  Store,
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'
import Logo from '@/components/Logo'

const perks = [
  {
    icon: Store,
    title: 'Post for free',
    text: 'List phones, food, fashion, books and services in minutes.',
  },
  {
    icon: MessageCircle,
    title: 'Chat on WhatsApp',
    text: 'Buyers contact you directly. No middleman.',
  },
  {
    icon: Sparkles,
    title: 'Get seen faster',
    text: 'Feature a listing from ₦200 and stay on top.',
  },
]

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-gray-50/70 py-3.5 pl-11 pr-4 text-base text-primary placeholder:text-gray-400 outline-none transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-accent/15'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/'
  const { user, loading } = useAuth()

  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const safeNext = next.startsWith('/') ? next : '/'

  const switchMode = (newMode) => {
    if (busy) return
    setMode(newMode)
    setError('')
    setNotice('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!supabase) {
      setError('Supabase is not configured. Check the environment variables and try again.')
      return
    }

    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Your password must be at least 6 characters.')
      return
    }

    setBusy(true)

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        })

        if (signUpError) {
          setError(signUpError.message)
          return
        }

        if (!data.session) {
          setNotice('Account created. Check your email to confirm your account, then sign in here.')
          setMode('signin')
          return
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (signInError) {
          setError(signInError.message)
          return
        }
      }

      router.push(safeNext)
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  const signedIn = !loading && user && !busy

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-background">
      {/* Soft background accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -right-24 top-1/2 h-72 w-72 rounded-full bg-category/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:py-14">
        <div className="grid overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-[0_24px_60px_-24px_rgba(22,27,34,0.35)] md:grid-cols-[1.05fr_1fr]">
          {/* Brand panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2B4C7E] via-[#234268] to-[#1B4B4F] p-7 text-white sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />
              <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/5" />
            </div>

            <div className="relative">
              <Link href="/" aria-label="Auchi Marketplace home" className="inline-flex">
                <Logo variant="light" />
              </Link>

              <h2 className="mt-8 text-3xl font-semibold leading-tight tracking-tight font-heading sm:mt-10 sm:text-4xl">
                Sell to students around Auchi Poly.
              </h2>
              <p className="mt-3 max-w-sm text-sm text-white/70 sm:text-base">
                Join the campus marketplace. Post your first listing in less than a minute.
              </p>

              <ul className="mt-8 space-y-5">
                {perks.map((perk) => {
                  const Icon = perk.icon
                  return (
                    <li key={perk.title} className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                        <Icon className="h-5 w-5 text-[#B8D0EF]" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold sm:text-base">
                          {perk.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-white/65 sm:text-sm">
                          {perk.text}
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>

            <p className="relative mt-10 text-xs text-white/50">
              © {new Date().getFullYear()} Auchi Marketplace
            </p>
          </div>

          {/* Form panel */}
          <div className="flex flex-col justify-center p-7 sm:p-10">
            {signedIn ? (
              <div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                </span>
                <h1 className="mt-5 text-2xl font-semibold tracking-tight font-heading text-primary sm:text-3xl">
                  You are signed in
                </h1>
                <p className="mt-2 break-all text-muted">{user.email}</p>
                <div className="mt-7 flex flex-col gap-3">
                  <button
                    onClick={() => router.push(safeNext)}
                    className="group flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3.5 font-semibold text-white shadow-lg shadow-accent/25 transition hover:bg-[#23406B]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <button
                    onClick={() => router.push('/my-listings')}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 font-medium text-primary transition hover:border-accent hover:bg-gray-50"
                  >
                    Go to my listings
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-semibold tracking-tight font-heading text-primary sm:text-3xl">
                  {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                </h1>
                <p className="mt-2 text-sm text-muted sm:text-base">
                  {mode === 'signin'
                    ? 'Sign in to post listings and feature them.'
                    : 'Free for students and campus vendors. Posting is free.'}
                </p>

                {/* Mode switch */}
                <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    aria-pressed={mode === 'signin'}
                    className={`rounded-lg py-2.5 text-sm font-medium transition ${
                      mode === 'signin'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted hover:text-primary'
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    aria-pressed={mode === 'signup'}
                    className={`rounded-lg py-2.5 text-sm font-medium transition ${
                      mode === 'signup'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted hover:text-primary'
                    }`}
                  >
                    Create account
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                {notice && (
                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm text-accent">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>{notice}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-primary">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                      <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-primary">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-gray-100 hover:text-primary"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3.5 font-semibold text-white shadow-lg shadow-accent/25 transition hover:bg-[#23406B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign in'
                        : 'Create account'}
                    {!busy && (
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    )}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-muted">
                  {mode === 'signin' ? 'New to Auchi Marketplace?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                    className="font-semibold text-accent hover:underline"
                  >
                    {mode === 'signin' ? 'Create an account' : 'Sign in'}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
