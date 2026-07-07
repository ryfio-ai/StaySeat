import { createServerSupabase } from '@/lib/supabase/server'
import { getPendingProperties } from '@/lib/queries/admin'
import Link from 'next/link'
import { MapPin, User as UserIcon, CheckCircle } from 'lucide-react'

export const dynamic = 'force-dynamic' // Always fetch fresh data

export default async function AdminDashboardPage() {
  const supabase = createServerSupabase()
  const properties = await getPendingProperties(supabase)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-display text-ink-navy">Pending Approvals</h1>
        <div className="bg-marigold/10 text-marigold-deep px-4 py-2 rounded-full font-bold text-sm">
          {properties.length} Properties Awaiting Review
        </div>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white rounded-xl shadow-ticket border border-hairline p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-display text-ink-navy mb-2">All Caught Up!</h3>
          <p className="text-ink-60">There are currently no properties awaiting moderation.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <Link 
              key={property.id} 
              href={`/admin/property/${property.id}`}
              className="bg-white rounded-xl shadow-ticket border border-hairline p-5 hover:shadow-lg transition-all hover:-translate-y-1 group block relative"
            >
              {/* Fake notches for ticket look */}
              <div className="absolute top-1/2 -left-2 w-4 h-4 rounded-full bg-gray-50 -translate-y-1/2 z-10 border-r border-hairline" />
              <div className="absolute top-1/2 -right-2 w-4 h-4 rounded-full bg-gray-50 -translate-y-1/2 z-10 border-l border-hairline" />
              
              <div className="border-b border-dashed border-stub-line pb-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="bg-ink-navy text-white text-xs font-bold px-2 py-1 rounded capitalize tracking-wider">
                    {property.property_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono font-bold text-ink-30">
                    {new Date(property.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-display text-lg text-ink-navy group-hover:text-marigold transition-colors line-clamp-1">
                  {property.title}
                </h3>
                <p className="text-sm font-medium text-ink-60 flex items-center mt-2">
                  <MapPin className="w-4 h-4 mr-1 opacity-70" />
                  {property.area}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-ink-60 uppercase tracking-wider text-[10px] font-bold">Base Rent</span>
                  <span className="font-mono font-bold text-ink-navy">₹{property.monthly_rent_from}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-ink-60 uppercase tracking-wider text-[10px] font-bold">Gender</span>
                  <span className="font-bold text-ink-navy capitalize">{property.gender_preference}</span>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-hairline">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-ink-30 shrink-0">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold text-ink-navy truncate">{property.user?.full_name || 'Unknown Owner'}</p>
                    <p className="text-xs text-ink-60 truncate">{property.user?.email}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
