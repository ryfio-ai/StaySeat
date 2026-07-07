'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<'seeker' | 'owner'>('seeker')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      })

      if (signUpError) {
        setError(signUpError.message)
      } else if (data.user) {
        // Create user profile in users table
        await supabase.from('users').insert({
          id: data.user.id,
          email,
          full_name: fullName,
          role,
        })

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
      <div className="w-full max-w-md my-8">
        <div className="bg-white rounded-xl shadow-ticket border border-hairline p-8 relative">
          {/* Fake notches for ticket look */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-paper border-b border-hairline" />

          <div className="text-center mb-8 mt-4">
            <h1 className="text-4xl font-display text-ink-navy">StaySeat</h1>
            <p className="text-ink-60 mt-2 font-medium">Create your account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-ink-navy mb-1 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 border border-hairline bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-marigold transition-shadow"
                required
              />
            </div>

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

            <div>
              <label className="block text-sm font-bold text-ink-navy mb-2 uppercase tracking-wider">
                I am a
              </label>
              <div className="flex gap-4">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="seeker"
                    checked={role === 'seeker'}
                    onChange={(e) =>
                      setRole(e.target.value as 'seeker' | 'owner')
                    }
                    className="mr-2 text-marigold focus:ring-marigold"
                  />
                  <span className="text-ink-navy font-medium">Seeker</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    value="owner"
                    checked={role === 'owner'}
                    onChange={(e) =>
                      setRole(e.target.value as 'seeker' | 'owner')
                    }
                    className="mr-2 text-marigold focus:ring-marigold"
                  />
                  <span className="text-ink-navy font-medium">Property Owner</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-marigold text-white font-bold text-lg py-3 rounded-full hover:bg-marigold-deep disabled:opacity-50 transition-all shadow-ticket active:scale-95 uppercase tracking-wider mt-4"
            >
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-dashed border-stub-line text-center">
            <p className="text-ink-60 font-medium">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-marigold hover:text-marigold-deep font-bold">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
