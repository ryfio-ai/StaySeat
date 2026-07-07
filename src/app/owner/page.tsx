export const dynamic = 'force-dynamic'
import { createServerSupabase } from '@/lib/supabase/server'
import { getOwnerProperties, getOwnerEnquiries } from '@/lib/queries'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Building2, Plus, Users, MessageSquare } from 'lucide-react'

export const revalidate = 0

export default async function OwnerDashboardPage() {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    redirect('/auth/login')
  }

  const [properties, enquiries] = await Promise.all([
    getOwnerProperties(session.user.id),
    getOwnerEnquiries(session.user.id)
  ])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-ink-navy">
      <header className="bg-white border-b border-hairline py-6 px-4 md:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-display uppercase tracking-wider">Owner Dashboard</h1>
          <Link 
            href="/owner/add-property"
            className="bg-marigold hover:bg-marigold-deep text-white px-4 py-2 rounded-full font-bold uppercase tracking-wider text-sm flex items-center shadow-ticket transition-transform active:scale-95"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Property
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column: Properties */}
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-display flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-marigold" />
            My Properties
          </h2>
          
          {properties.length === 0 ? (
            <div className="bg-white p-8 rounded-xl shadow-ticket border border-hairline text-center">
              <p className="text-ink-60 mb-4">You haven&apos;t listed any properties yet.</p>
              <Link 
                href="/owner/add-property"
                className="inline-block bg-ink-navy text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm shadow-sm"
              >
                List your first property
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {properties.map(property => (
                <div key={property.id} className="bg-white p-5 rounded-xl shadow-ticket border border-hairline relative">
                  <div className={`absolute top-4 right-4 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm
                    ${property.status === 'approved' ? 'bg-green-100 text-green-700' : 
                      property.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}
                  >
                    {property.status}
                  </div>
                  <h3 className="font-bold text-lg pr-20 line-clamp-1">{property.title}</h3>
                  <p className="text-sm text-ink-60 mb-4">{property.area}</p>
                  
                  <Link href={`/property/${property.id}`} className="text-marigold hover:text-marigold-deep text-sm font-bold uppercase tracking-wider">
                    View Details &rarr;
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Leads / Enquiries */}
        <div className="space-y-6">
          <h2 className="text-xl font-display flex items-center">
            <Users className="w-5 h-5 mr-2 text-marigold" />
            Forwarded Leads
          </h2>

          {enquiries.length === 0 ? (
            <div className="bg-white p-6 rounded-xl shadow-ticket border border-hairline text-center">
              <MessageSquare className="w-8 h-8 text-ink-30 mx-auto mb-2" />
              <p className="text-ink-60 text-sm">No leads have been forwarded to you yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {enquiries.map((enquiry: any) => (
                <div key={enquiry.id} className="bg-white p-5 rounded-xl shadow-ticket border border-hairline">
                  <h4 className="font-bold text-sm mb-1">{enquiry.properties?.title}</h4>
                  <div className="space-y-1 mb-3">
                    <p className="text-sm text-ink-60"><strong>Name:</strong> {enquiry.seeker?.full_name || 'Anonymous'}</p>
                    <p className="text-sm text-ink-60"><strong>Phone:</strong> {enquiry.seeker?.phone || 'N/A'}</p>
                    <p className="text-sm text-ink-60"><strong>Email:</strong> {enquiry.seeker?.email || 'N/A'}</p>
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-marigold bg-marigold/10 inline-block px-2 py-1 rounded">
                    Status: {enquiry.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
