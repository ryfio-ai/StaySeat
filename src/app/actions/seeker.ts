'use server'

import { createServerSupabase } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleFavorite(propertyId: string, isFavorited: boolean) {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    return { error: 'You must be logged in to favorite a property', status: 401 }
  }

  try {
    if (isFavorited) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', session.user.id)
        .eq('property_id', propertyId)
      revalidatePath(`/property/${propertyId}`)
      return { success: true, isFavorited: false }
    } else {
      await supabase
        .from('favorites')
        .insert([{
          user_id: session.user.id,
          property_id: propertyId
        }] as any)
      revalidatePath(`/property/${propertyId}`)
      return { success: true, isFavorited: true }
    }
  } catch (error: any) {
    return { error: error.message, status: 500 }
  }
}

export async function sendInterest(propertyId: string, channel: 'whatsapp' | 'call' | 'hold_request', message?: string) {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    return { error: 'You must be logged in to send interest', status: 401 }
  }

  try {
    const { error } = await supabase
      .from('enquiries')
      .insert([{
        seeker_id: session.user.id,
        property_id: propertyId,
        channel,
        message,
        status: 'new'
      }] as any)

    if (error) {
      return { error: error.message, status: 500 }
    }

    return { success: true }
  } catch (error: any) {
    return { error: error.message, status: 500 }
  }
}
