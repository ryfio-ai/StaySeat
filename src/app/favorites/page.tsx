export const dynamic = 'force-dynamic'
import { createServerSupabase } from '@/lib/supabase/server'
import { getUserFavorites } from '@/lib/queries'
import { PropertyGrid } from '@/components/ui/PropertyGrid'
import { redirect } from 'next/navigation'

export default async function FavoritesPage() {
  const supabase = createServerSupabase()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session?.user) {
    redirect('/auth/login')
  }

  const favorites = await getUserFavorites(session.user.id)
  
  // Extract just the property rows for the PropertyGrid
  const properties = favorites.map(f => f.properties).filter(Boolean) as any[]
  
  // Set of favorite IDs to pass to the grid
  const favoriteIds = new Set(properties.map(p => p.id))

  return (
    <div className="min-h-screen bg-paper flex flex-col pt-20 font-sans text-ink-navy">
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-3xl font-display mb-8">My Saved Properties</h1>
        
        <PropertyGrid 
          properties={properties} 
          favorites={favoriteIds}
          emptyMessage="You haven't saved any properties yet. Click the heart icon on properties you like to save them for later."
        />
      </div>
    </div>
  )
}
