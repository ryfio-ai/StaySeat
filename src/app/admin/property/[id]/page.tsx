import { notFound, redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { getPropertyById, getPropertyBedMap } from '@/lib/queries'
import { updatePropertyStatus } from '@/lib/queries/admin'
import { revalidatePath } from 'next/cache'
import PropertyDetailClient from '@/app/property/[id]/PropertyDetailClient'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface AdminPropertyReviewProps {
  params: {
    id: string
  }
}

export default async function AdminPropertyReviewPage({ params }: AdminPropertyReviewProps) {
  // We need to fetch the property. Even though it's pending, getPropertyById only returns approved properties?
  // Let's check getPropertyById. Oh wait, getPropertyById might not have a filter for is_approved. Let's see:
  // getPropertyById in src/lib/queries/index.ts doesn't filter by status! It just fetches by ID. So it works.
  let property
  try {
    property = await getPropertyById(params.id)
  } catch (err) {
    return notFound()
  }

  if (!property) return notFound()

  // Ensure it's pending (or at least show a banner if it's already approved)
  const isPending = property.status === 'pending'

  // Fetch the bed map layout built by the owner
  const bedMap = await getPropertyBedMap(params.id)

  // Server Actions for Approval/Rejection
  async function handleApprove() {
    'use server'
    const serverClient = createServerSupabase()
    await updatePropertyStatus(serverClient, params.id, 'approved', true)
    revalidatePath('/admin')
    revalidatePath('/search')
    redirect('/admin')
  }

  async function handleReject() {
    'use server'
    const serverClient = createServerSupabase()
    await updatePropertyStatus(serverClient, params.id, 'rejected', false)
    revalidatePath('/admin')
    redirect('/admin')
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <Link href="/admin" className="text-ink-60 hover:text-ink-navy transition-colors font-bold flex items-center text-sm uppercase tracking-wider">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Pending List
        </Link>
        {!isPending && (
          <span className="bg-ink-10 text-ink-navy px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            Status: {property.status}
          </span>
        )}
      </div>

      {isPending && (
        <div className="bg-white rounded-xl shadow-ticket border-2 border-marigold p-6 flex flex-col md:flex-row items-center justify-between gap-6 sticky top-4 z-50">
          <div>
            <h2 className="text-xl font-display text-ink-navy">Review Property: {property.title}</h2>
            <p className="text-sm font-medium text-ink-60 mt-1">
              Please review the photos, amenities, and floor plan below. If everything looks good, approve the listing to make it live.
            </p>
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <form action={handleReject} className="flex-1 md:flex-none">
              <button 
                type="submit"
                className="w-full bg-white border border-red-200 text-red-600 hover:bg-red-50 font-bold py-3 px-6 rounded-full transition-colors flex items-center justify-center uppercase tracking-wider text-sm shadow-sm"
              >
                <XCircle className="w-5 h-5 mr-2" /> Reject
              </button>
            </form>
            <form action={handleApprove} className="flex-1 md:flex-none">
              <button 
                type="submit"
                className="w-full bg-marigold text-ink-navy hover:bg-marigold-deep font-bold py-3 px-6 rounded-full transition-colors flex items-center justify-center uppercase tracking-wider text-sm shadow-ticket"
              >
                <CheckCircle2 className="w-5 h-5 mr-2" /> Approve
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reuse the Seeker's detailed view so the Admin sees exactly what the Seeker will see */}
      <div className="opacity-90 pointer-events-none">
        <div className="bg-ink-navy text-white text-center py-2 text-xs font-bold uppercase tracking-widest rounded-t-xl">
          Seeker Preview Mode (Read-Only)
        </div>
        <div className="bg-white rounded-b-xl overflow-hidden border-x border-b border-hairline shadow-sm">
          <PropertyDetailClient property={property} initialBedMap={bedMap} />
        </div>
      </div>
    </div>
  )
}
