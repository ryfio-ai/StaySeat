import { notFound } from 'next/navigation'
import { getPropertyById, getPropertyBedMap } from '@/lib/queries'
import { getPropertyReviews } from '@/lib/queries/reviews'
import { createServerSupabase } from '@/lib/supabase/server'
import PropertyDetailClient from './PropertyDetailClient'

export const dynamic = 'force-dynamic'

interface PropertyPageProps {
  params: {
    id: string
  }
}

export const revalidate = 600 // Revalidate every 10 minutes

export async function generateMetadata({ params }: PropertyPageProps): Promise<import('next').Metadata> {
  try {
    const property = await getPropertyById(params.id)
    if (!property) return {}
    
    return {
      title: `${property.name} - StaySeat`,
      description: property.description || `Check out ${property.name} on StaySeat.`,
      openGraph: {
        title: `${property.name} - StaySeat`,
        description: property.description || `Check out ${property.name} on StaySeat.`,
        images: property.photos?.[0] ? [property.photos[0]] : [],
      }
    }
  } catch (e) {
    return {}
  }
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  try {
    const property = await getPropertyById(params.id)
    if (!property) {
      return notFound()
    }

    const bedMap = await getPropertyBedMap(params.id)
    const reviews = await getPropertyReviews(params.id)
    
    let isFavorited = false
    const supabase = createServerSupabase()
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.user) {
      const { data } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('property_id', params.id)
        .single()
      isFavorited = !!data
    }

    return (
      <main className="min-h-screen bg-gray-50 pb-20">
        <PropertyDetailClient property={property} initialBedMap={bedMap} isFavorited={isFavorited} initialReviews={reviews} />
      </main>
    )
  } catch (error) {
    console.error('Error loading property:', error)
    return notFound()
  }
}
