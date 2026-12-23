'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/'
  const { user, loading } = useAuth()

  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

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

      router.push(next.startsWith('/') ? next : '/')
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  if (!loading && user && !busy) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <h1 className="text-2xl font-semibold font-heading text-primary mb-2">You are signed in</h1>
        <p className="text-muted mb-6 break-all">{user.email}</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => router.push(next.startsWith('/') ? next : '/')}
            className="w-full bg-accent text-white py-3 px-4 font-medium hover:opacity-90 transition-opacity"
          >
            Continue
          </button>
          <button
            onClick={() => router.push('/my-listings')}
            className="w-full border border-gray-300 bg-white text-primary py-3 px-4 font-medium hover:border-accent transition-colors"
          >
            Go to my listings
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl sm:text-3xl font-semibold font-heading text-primary mb-2">
        {mode === 'signin' ? 'Sign in' : 'Create an account'}
      </h1>
      <p className="text-muted mb-6">
        {mode === 'signin'
          ? 'Sign in to post listings and feature them.'
          : 'Auchi Marketplace accounts are for students and campus vendors. Posting is free.'}
      </p>

      <div className="flex border border-gray-300 mb-6 bg-white">
        <button
          type="button"
          onClick={() => { setMode('signin'); setError(''); setNotice('') }}
          className={`flex-1 py-3 text-sm font-medium ${
            mode === 'signin' ? 'bg-accent text-white' : 'text-primary hover:bg-gray-50'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => { setMode('signup'); setError(''); setNotice('') }}
          className={`flex-1 py-3 text-sm font-medium ${
            mode === 'signup' ? 'bg-accent text-white' : 'text-primary hover:bg-gray-50'
          }`}
        >
          Create account
        </button>
      </div>

      {error && (
        <div className="bg-background border border-red-500 text-red-500 px-4 py-3 mb-4">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-background border border-accent text-accent px-4 py-3 mb-4">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-primary mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-primary mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-accent text-white py-3 px-4 hover:opacity-90 disabled:opacity-50 font-medium text-base min-h-[44px]"
        >
          {busy
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign in'
              : 'Create account'}
        </button>
      </form>
    </div>
  )
}
