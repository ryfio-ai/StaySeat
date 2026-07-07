import { supabase } from '@/lib/supabase/client'
import { Database } from '@/types/database'

export type ReviewWithUser = Database['public']['Tables']['reviews']['Row'] & {
  user: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export async function getPropertyReviews(propertyId: string) {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      user:users!reviews_user_id_fkey(full_name, avatar_url)
    `)
    .eq('property_id', propertyId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch reviews: ${error.message}`);
  }
  
  return data as unknown as ReviewWithUser[];
}
