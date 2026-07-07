'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { MapPin, CheckCircle2, Info, Navigation2, Building2 } from 'lucide-react'
import { Database } from '@/types/database'
import LeafletMapEmbed from '@/components/map/LeafletMapEmbed'
import { BedBuilderCanvas } from '@/components/bed-builder/BedBuilderCanvas'
import { BedCheckoutSheet } from '@/components/bed-builder/BedCheckoutSheet'
import FavoriteButton from '@/components/ui/FavoriteButton'
import SendInterestButton from '@/components/ui/SendInterestButton'
import ReviewsSection from '@/components/property/ReviewsSection'
import { ReviewWithUser } from '@/lib/queries/reviews'
import { useHistoryStore } from '@/lib/store'
import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { useRealtimeBedSync } from '@/hooks/useRealtimeBedSync'
import { Bed } from '@/types/bed-builder'

type Property = Database['public']['Tables']['properties']['Row']
type Floor = Database['public']['Tables']['floors']['Row'] & {
  rooms: (Database['public']['Tables']['rooms']['Row'] & {
    beds: Database['public']['Tables']['beds']['Row'][]
  })[]
}

interface PropertyDetailClientProps {
  property: Property
  initialBedMap: Floor[]
  isFavorited?: boolean
  initialReviews?: ReviewWithUser[]
}

export default function PropertyDetailClient({ property, initialBedMap, isFavorited = false, initialReviews = [] }: PropertyDetailClientProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'beds'>('overview')
  const [checkoutBed, setCheckoutBed] = useState<Bed | null>(null)
  const { addRecentlyViewed } = useHistoryStore()
  
  // Set initial store data
  useEffect(() => {
    // Transform DB Floor[] to Store Floor[]
    const storeFloors = initialBedMap.map(f => ({
      id: f.id,
      propertyId: f.property_id,
      name: f.floor_name,
      order: f.floor_number,
      width: 1200, // Default width for SVG canvas
      height: 800,
      rooms: f.rooms.map(r => ({
        id: r.id,
        floorId: f.id,
        x: (r as any).x || 100, // Handle missing SVG coords gracefully
        y: (r as any).y || 100,
        width: (r as any).width || 300,
        height: (r as any).height || 400,
        label: `Room ${r.room_number}`,
        sharingType: r.sharing_type as any
      })),
      beds: f.rooms.flatMap(r => r.beds.map(b => ({
        id: b.id,
        roomId: r.id,
        x: (b as any).x || 120,
        y: (b as any).y || 120,
        width: (b as any).width || 60,
        height: (b as any).height || 100,
        number: b.bed_label,
        status: b.status as any,
        price: b.rent_override || r.base_rent
      })))
    }))

    useBedBuilderStore.setState({
      floors: storeFloors,
      activeFloorId: storeFloors[0]?.id || null
    })
  }, [initialBedMap])

  // Activate realtime sync
  useRealtimeBedSync(property.id)

  useEffect(() => {
    addRecentlyViewed(property.id)
  }, [property.id, addRecentlyViewed])

  return (
    <div className="max-w-4xl mx-auto md:py-8 font-sans relative">
      {/* Mobile-first Header / Image Gallery */}
      <div className="relative w-full h-64 md:h-96 md:rounded-2xl overflow-hidden shadow-ticket">
        <Image
          src={property.photos?.[0] || 'https://example.com/pg1-1.jpg'}
          alt={property.title}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-navy/80 via-ink-navy/20 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <div className="inline-block px-2 py-1 bg-marigold text-white text-xs font-bold rounded-sm mb-2 capitalize tracking-wider uppercase">
            {property.property_type.replace('_', ' ')}
          </div>
          <div className="flex items-start justify-between">
            <h1 className="text-3xl font-display mb-1">{property.title}</h1>
            <FavoriteButton propertyId={property.id} isFavorited={isFavorited} />
          </div>
          <div className="flex items-center text-sm text-white/90 mt-1">
            <MapPin className="w-4 h-4 mr-1" />
            {property.area}, {property.address}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-20 bg-white border-b border-hairline shadow-sm md:static md:mt-6 md:rounded-xl md:shadow-ticket border-dashed border-stub-line">
        <div className="flex overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'overview' ? 'border-marigold text-marigold' : 'border-transparent text-ink-60 hover:text-ink-navy'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('beds')}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'beds' ? 'border-marigold text-marigold' : 'border-transparent text-ink-60 hover:text-ink-navy'
            }`}
          >
            Select Bed
          </button>
        </div>
      </div>

      <div className="p-4 md:p-0 mt-4 md:mt-6">
        {activeTab === 'overview' ? (
          <div className="space-y-6 md:grid md:grid-cols-3 md:gap-8 md:space-y-0">
            <div className="md:col-span-2 space-y-6">
              {/* About */}
              <section className="bg-white p-5 rounded-xl shadow-ticket border border-hairline relative">
                {/* Fake notches for ticket look */}
                <div className="absolute top-1/2 -left-2 w-4 h-4 rounded-full bg-paper -translate-y-1/2 z-10 border-r border-hairline" />
                <div className="absolute top-1/2 -right-2 w-4 h-4 rounded-full bg-paper -translate-y-1/2 z-10 border-l border-hairline" />
                
                <h2 className="text-xl font-display mb-4 flex items-center text-ink-navy">
                  <Info className="w-5 h-5 mr-2 text-marigold" />
                  About Property
                </h2>
                <div className="grid grid-cols-2 gap-4 mb-4 border-b border-dashed border-stub-line pb-4">
                  <div>
                    <p className="text-xs text-ink-60 uppercase tracking-wider">Rent From</p>
                    <p className="font-mono font-bold text-ink-navy text-lg">₹{property.monthly_rent_from}/mo</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-60 uppercase tracking-wider">Deposit</p>
                    <p className="font-mono font-bold text-ink-navy text-lg">₹{property.security_deposit}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-60 uppercase tracking-wider">Gender</p>
                    <p className="font-bold text-ink-navy capitalize">{property.gender_preference}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-60 uppercase tracking-wider">Type</p>
                    <p className="font-bold text-ink-navy capitalize">{property.property_type.replace('_', ' ')}</p>
                  </div>
                </div>
                {property.rules && (
                  <div className="mt-4">
                    <p className="text-sm text-ink-60 leading-relaxed">{property.rules}</p>
                  </div>
                )}
              </section>

              {/* Amenities */}
              <section className="bg-white p-5 rounded-xl shadow-ticket border border-hairline">
                <h2 className="text-xl font-display mb-4 flex items-center text-ink-navy">
                  <CheckCircle2 className="w-5 h-5 mr-2 text-marigold" />
                  Amenities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities?.map((amenity) => (
                    <div key={amenity} className="flex items-center text-sm text-ink-60 bg-paper px-3 py-2 rounded-lg font-medium">
                      <span className="capitalize">{amenity.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </section>
              
              {/* Nearby Landmarks */}
              {((property.nearby_colleges?.length ?? 0) > 0 || (property.nearby_companies?.length ?? 0) > 0) && (
                <section className="bg-white p-5 rounded-xl shadow-ticket border border-hairline">
                  <h2 className="text-xl font-display mb-4 flex items-center text-ink-navy">
                    <Building2 className="w-5 h-5 mr-2 text-marigold" />
                    Nearby Landmarks
                  </h2>
                  <div className="space-y-3">
                    {property.nearby_colleges?.map((college) => (
                      <div key={college} className="flex items-start text-sm text-ink-60 font-medium">
                        <span className="w-2 h-2 mt-1.5 mr-2 bg-marigold rounded-full flex-shrink-0" />
                        {college}
                      </div>
                    ))}
                    {property.nearby_companies?.map((company) => (
                      <div key={company} className="flex items-start text-sm text-ink-60 font-medium">
                        <span className="w-2 h-2 mt-1.5 mr-2 bg-ink-navy rounded-full flex-shrink-0" />
                        {company}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar / Map */}
            <div className="md:col-span-1 space-y-6">
              <section className="bg-white p-5 rounded-xl shadow-ticket border border-hairline">
                <h2 className="text-xl font-display mb-4 flex items-center text-ink-navy">
                  <Navigation2 className="w-5 h-5 mr-2 text-marigold" />
                  Location
                </h2>
                <p className="text-sm text-ink-60 mb-4 font-medium">{property.address}, {property.area}</p>
                <div className="h-48 rounded-lg overflow-hidden relative z-0">
                  {property.latitude && property.longitude ? (
                    <LeafletMapEmbed 
                      latitude={property.latitude} 
                      longitude={property.longitude} 
                      title={property.title}
                    />
                  ) : (
                    <div className="w-full h-full bg-paper flex items-center justify-center text-ink-30">
                      Map not available
                    </div>
                  )}
                </div>
              </section>

              {/* Action Buttons */}
              <div className="space-y-4 pt-4 border-t border-hairline border-dashed">
                <button 
                  onClick={() => setActiveTab('beds')}
                  className="w-full bg-marigold hover:bg-marigold-deep text-white font-bold py-4 rounded-full shadow-ticket transition-transform active:scale-95 text-lg uppercase tracking-wider"
                >
                  Check Bed Availability
                </button>
                
                <SendInterestButton propertyId={property.id} />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-paper p-4 md:p-0 rounded-xl shadow-ticket border border-glass-border overflow-hidden h-[600px] flex flex-col relative">
            <div className="p-4 border-b border-glass-border bg-glass-bg backdrop-blur-md z-10 flex justify-between items-center">
              <div>
                <h3 className="font-display text-xl text-white">Select your Bed</h3>
                <p className="text-sm text-ink-60">Visual bed map. Click an available bed to book.</p>
              </div>
              <div className="flex gap-4 text-xs font-bold font-sans">
                <span className="flex items-center gap-1 text-bed-available"><div className="w-3 h-3 rounded-full bg-bed-available animate-pulse-glow" /> Available</span>
                <span className="flex items-center gap-1 text-ink-60"><div className="w-3 h-3 rounded-full bg-glass-bg border border-glass-border" /> Occupied</span>
              </div>
            </div>
            
            <div className="flex-1 relative cursor-crosshair">
              <BedBuilderCanvas isOwner={false} onBedClick={(bed) => setCheckoutBed(bed)} />
            </div>
          </div>
        )}
        
        {/* Reviews Section at the bottom */}
        <ReviewsSection propertyId={property.id} initialReviews={initialReviews} />
      </div>

      <BedCheckoutSheet 
        bed={checkoutBed} 
        isOpen={!!checkoutBed} 
        onClose={() => setCheckoutBed(null)} 
      />
    </div>
  )
}
