'use server'

import { createServerSupabase } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function submitReview(propertyId: string, rating: number, comment: string) {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    return { error: 'You must be logged in to leave a review', status: 401 }
  }

  const { error } = await supabase
    .from('reviews')
    .insert([{
      property_id: propertyId,
      user_id: session.user.id,
      rating,
      comment,
      is_verified_stay: false
    }] as any)

  if (error) {
    return { error: error.message, status: 500 }
  }

  revalidatePath(`/property/${propertyId}`)
  return { success: true }
}
