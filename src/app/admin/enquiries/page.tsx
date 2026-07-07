export const dynamic = 'force-dynamic'
import { createServerSupabase } from '@/lib/supabase/server'
import { getAllEnquiries } from '@/lib/queries/admin'
import { redirect } from 'next/navigation'
import AdminEnquiriesClient from './AdminEnquiriesClient'

export const revalidate = 0

export default async function AdminEnquiriesPage() {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    redirect('/auth/login')
  }

  // Assuming middleware or another check ensures the user is an admin
  const enquiries = await getAllEnquiries(supabase)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-ink-navy text-white py-6 px-4 md:px-8 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-display uppercase tracking-wider">Lead Moderation</h1>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        <AdminEnquiriesClient initialEnquiries={enquiries} />
      </main>
    </div>
  )
}
