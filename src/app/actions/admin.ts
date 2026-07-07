'use server'

import { createServerSupabase } from '@/lib/supabase/server'
import { updateEnquiryStatus } from '@/lib/queries/admin'
import { revalidatePath } from 'next/cache'

export async function forwardEnquiry(enquiryId: string) {
  const supabase = createServerSupabase()
  
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) {
    return { error: 'Unauthorized', status: 401 }
  }

  try {
    await updateEnquiryStatus(supabase, enquiryId, 'forwarded')
    revalidatePath('/admin/enquiries')
    return { success: true }
  } catch (error: any) {
    return { error: error.message, status: 500 }
  }
}
