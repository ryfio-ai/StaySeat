'use client' // Error components must be Client Components

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center font-sans text-ink-navy px-4">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-ticket border border-hairline max-w-lg w-full text-center relative overflow-hidden">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        
        <h1 className="text-3xl font-display mb-4 text-ink-navy">Something went wrong!</h1>
        <p className="text-ink-60 mb-8 leading-relaxed">
          We&apos;re sorry, but an unexpected error occurred while processing your request. Our team has been notified.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => reset()}
            className="bg-ink-navy hover:bg-ink-80 text-white font-bold py-4 px-8 rounded-full uppercase tracking-wider text-sm transition-transform active:scale-95 shadow-sm"
          >
            Try again
          </button>
          <Link 
            href="/" 
            className="bg-transparent border-2 border-ink-navy text-ink-navy hover:bg-gray-50 font-bold py-4 px-8 rounded-full uppercase tracking-wider text-sm transition-all shadow-sm"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  )
}
