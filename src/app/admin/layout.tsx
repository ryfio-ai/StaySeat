export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { ReactNode } from 'react'
import { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Admin Dashboard | StaySeat',
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    redirect('/auth/login')
  }

  // Fetch user role from public.users
  const { data: userProfile } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single() as { data: { role: string } | null }

  if (!userProfile || userProfile.role !== 'admin') {
    redirect('/search')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Admin Navbar */}
      <nav className="bg-ink-navy text-white shadow-sm border-b border-ink-60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-4">
              <ShieldCheck className="w-8 h-8 text-marigold" />
              <span className="font-display text-xl tracking-wide uppercase">Admin Portal</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/admin" className="text-sm font-bold tracking-wider hover:text-marigold transition-colors flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <Link href="/search" className="text-sm font-bold tracking-wider hover:text-marigold transition-colors flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Exit to Site
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
