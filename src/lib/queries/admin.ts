import { Database } from '@/types/database'


export type PropertyWithUser = Database['public']['Tables']['properties']['Row'] & {
  user: {
    full_name: string | null;
    email: string | null;
  } | null;
}

export async function getPendingProperties(supabase: any) {
  const { data, error } = await supabase
    .from('properties')
    .select(`
      *,
      user:users!properties_owner_id_fkey(full_name, email)
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch pending properties: ${error.message}`);
  }
  
  return data as unknown as PropertyWithUser[];
}

export async function updatePropertyStatus(
  supabase: any,
  propertyId: string, 
  status: 'approved' | 'rejected', 
  is_approved: boolean
) {
  const { data, error } = await supabase
    .from('properties')
    .update({ 
      status, 
      is_approved,
      updated_at: new Date().toISOString()
    })
    .eq('id', propertyId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update property status: ${error.message}`);
  }
  
  return data;
}

export type EnquiryWithDetails = Database['public']['Tables']['enquiries']['Row'] & {
  seeker: {
    full_name: string | null;
    phone: string | null;
    email: string | null;
  } | null;
  properties: {
    id: string;
    title: string;
    owner_id: string;
  } | null;
}

export async function getAllEnquiries(supabase: any) {
  const { data, error } = await supabase
    .from('enquiries')
    .select(`
      *,
      seeker:users!enquiries_seeker_id_fkey(full_name, phone, email),
      properties(id, title, owner_id)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch all enquiries: ${error.message}`);
  }
  
  return data as unknown as EnquiryWithDetails[];
}

export async function updateEnquiryStatus(
  supabase: any,
  enquiryId: string, 
  status: 'new' | 'forwarded' | 'contacted' | 'converted' | 'closed'
) {
  const { data, error } = await supabase
    .from('enquiries')
    .update({ 
      status, 
      updated_at: new Date().toISOString()
    })
    .eq('id', enquiryId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update enquiry status: ${error.message}`);
  }
  
  return data;
}
