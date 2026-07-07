'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        setError(signInError.message)
      } else {
        router.push('/search')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-ticket border border-hairline p-8 relative">
          {/* Fake notches for ticket look */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-paper border-b border-hairline" />
          
          <div className="text-center mb-8 mt-4">
            <h1 className="text-4xl font-display text-ink-navy">StaySeat</h1>
            <p className="text-ink-60 mt-2 font-medium">Login to your account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-ink-navy mb-1 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-hairline bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-marigold transition-shadow"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink-navy mb-1 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-hairline bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-marigold transition-shadow"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-marigold text-white font-bold text-lg py-3 rounded-full hover:bg-marigold-deep disabled:opacity-50 transition-all shadow-ticket active:scale-95 uppercase tracking-wider mt-4"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-dashed border-stub-line text-center">
            <p className="text-ink-60 font-medium">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" className="text-marigold hover:text-marigold-deep font-bold">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
