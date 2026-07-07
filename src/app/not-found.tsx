import Link from 'next/link'
import { MapPinOff } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center font-sans text-ink-navy px-4">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-ticket border border-hairline max-w-lg w-full text-center relative overflow-hidden">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <MapPinOff className="w-10 h-10 text-ink-60" />
        </div>
        
        <h1 className="text-4xl font-display mb-4 text-ink-navy">404</h1>
        <h2 className="text-xl font-bold mb-4">Page Not Found</h2>
        <p className="text-ink-60 mb-8 leading-relaxed">
          The property or page you are looking for doesn&apos;t exist, has been moved, or is temporarily unavailable.
        </p>
        
        <Link 
          href="/" 
          className="inline-block bg-marigold hover:bg-marigold-deep text-white font-bold py-4 px-8 rounded-full uppercase tracking-wider text-sm transition-transform active:scale-95 shadow-sm"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
