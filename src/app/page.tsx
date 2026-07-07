import Link from 'next/link'
import { PropertyCard } from '@/components/ui/PropertyCard'
import { PageTransition } from '@/components/ui/PageTransition'
import { GlassCard } from '@/components/ui/GlassCard'
import { Sparkles } from 'lucide-react'
import { NavHeader } from '@/components/ui/nav-header'

// Mock data for the teaser
const mockProperty: any = {
  id: 'mock-1',
  owner_id: 'owner-1',
  title: 'Cozy Boys PG near KCT',
  property_type: 'boys_pg',
  gender_preference: 'male',
  monthly_rent_from: 6500,
  security_deposit: 10000,
  address: 'Saravanampatti',
  area: 'Saravanampatti',
  latitude: 11.0168,
  longitude: 76.9558,
  amenities: ['wifi', 'ac', 'food'],
  rules: null,
  photos: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=2069&auto=format&fit=crop'],
  nearby_colleges: ['KCT'],
  nearby_companies: [],
  is_verified: true,
  status: 'approved',
  is_approved: true,
  created_at: new Date().toISOString(),
}

export default function Home() {
  return (
    <PageTransition className="min-h-screen font-sans">
      {/* Navigation */}
      <NavHeader />

      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left">
            <h1 className="text-5xl font-display font-black tracking-tight text-ink-navy sm:text-7xl leading-tight">
              Find your bed.<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-marigold to-marigold-deep">Book it like a seat.</span>
            </h1>
            <p className="mt-6 text-xl text-ink-60 max-w-2xl mx-auto lg:mx-0">
              Visual bed selection, real-time availability, zero hassle. Coimbatore&apos;s smartest way to find PGs and hostels.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/search"
                className="rounded-full bg-marigold px-8 py-4 text-lg font-bold text-white hover:bg-marigold-deep transition-transform active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.5)]"
              >
                Find Your Room
              </Link>
              <Link
                href="/owner/dashboard"
                className="rounded-full border border-glass-border bg-glass-bg backdrop-blur-sm px-8 py-4 text-lg font-bold text-ink-navy hover:bg-black/5 transition-colors"
              >
                List Your Property
              </Link>
              <Link 
                href="/magic-search" 
                className="inline-flex items-center justify-center gap-2 bg-marigold/10 hover:bg-marigold/20 border border-marigold/50 backdrop-blur-sm text-marigold font-bold py-4 px-8 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.2)] transition-all active:scale-95 mt-4 sm:mt-0"
              >
                <Sparkles className="w-5 h-5" />
                Try Magic Search
              </Link>
            </div>
          </div>

          {/* Mini Bed-Map Teaser */}
          <div className="flex-1 w-full max-w-md transform rotate-1 hover:rotate-0 transition-transform duration-500 perspective-1000">
            <GlassCard hoverEffect={false}>
              <div className="flex justify-between items-center mb-6 border-b border-dashed border-hairline pb-4 relative">
                <div>
                  <h3 className="font-display text-xl text-ink-navy">Room 101</h3>
                  <p className="text-sm text-ink-60 font-sans">4 Sharing • AC</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-lg text-marigold">₹6,500</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-bed-available/10 border-2 border-bed-available p-4 rounded-xl flex flex-col items-center cursor-pointer hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all relative">
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-bed-available rounded-full animate-pulse-glow" />
                  <span className="font-display text-2xl text-bed-available">A</span>
                  <span className="text-xs font-sans font-bold text-bed-available mt-1">AVAILABLE</span>
                </div>
                <div className="bg-glass-bg border-2 border-glass-border p-4 rounded-xl flex flex-col items-center opacity-70">
                  <span className="font-display text-2xl text-ink-30">B</span>
                  <span className="text-xs font-sans font-bold text-ink-30 mt-1">OCCUPIED</span>
                </div>
                <div className="bg-glass-bg border-2 border-glass-border p-4 rounded-xl flex flex-col items-center opacity-70">
                  <span className="font-display text-2xl text-ink-30">C</span>
                  <span className="text-xs font-sans font-bold text-ink-30 mt-1">OCCUPIED</span>
                </div>
                <div className="bg-bed-available/10 border-2 border-bed-available p-4 rounded-xl flex flex-col items-center cursor-pointer hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all">
                  <span className="font-display text-2xl text-bed-available">D</span>
                  <span className="text-xs font-sans font-bold text-bed-available mt-1">AVAILABLE</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Recently Added (Horizontal Scroll) */}
        <div className="mt-32">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-3xl font-display text-ink-navy">Near KCT Campus</h2>
            <Link href="/search" className="text-marigold font-bold hover:text-marigold-deep flex items-center transition-colors">
              View all
            </Link>
          </div>
          
          <div className="flex overflow-x-auto gap-6 pb-8 no-scrollbar snap-x">
            {[1, 2, 3].map((i) => (
              <div key={i} className="min-w-[320px] sm:min-w-[400px] snap-start">
                <PropertyCard property={{...mockProperty, id: `mock-${i}`}} distanceKm={1.2} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-glass-border bg-glass-bg backdrop-blur-md py-12 mt-20">
        <div className="mx-auto max-w-7xl px-4 text-center text-ink-60 font-sans sm:px-6 lg:px-8">
          <div className="text-2xl font-display text-ink-navy mb-4 opacity-50">StaySeat</div>
          <p>&copy; 2026 StaySeat. Anti-Gravity Edition.</p>
        </div>
      </footer>
    </PageTransition>
  )
}

