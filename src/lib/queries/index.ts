/**
 * Supabase database query utilities
 * All queries to the database should go through typed functions here.
 * This keeps queries organized, typed, and reusable across components.
 */

import { supabase } from '@/lib/supabase/client'
import { Database } from '@/types/database'

// ============ USER QUERIES ============

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw new Error(`Failed to get current user: ${error.message}`)
  return data.user
}

export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw new Error(`Failed to fetch user profile: ${error.message}`)
  return data
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Database['public']['Tables']['users']['Row']>
) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw new Error(`Failed to update user profile: ${error.message}`)
  return data
}

// ============ PROPERTY QUERIES ============

export async function getApprovedProperties(limit = 20, offset = 0) {
  const { data, error, count } = await supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_approved', true)
    .eq('status', 'approved')
    .range(offset, offset + limit - 1)
    .order('created_at', { ascending: false })

  if (error) throw new Error(`Failed to fetch properties: ${error.message}`)
  return { data, count: count ?? 0 }
}

export async function getPropertyById(propertyId: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', propertyId)
    .single()

  if (error) throw new Error(`Failed to fetch property: ${error.message}`)
  return data
}

export async function searchProperties(
  filters: {
    area?: string
    maxRent?: number
    minRent?: number
    genderPreference?: string
    propertyTypes?: string[]
    amenities?: string[]
  },
  limit = 20,
  offset = 0
) {
  let query = supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_approved', true)
    .eq('status', 'approved')

  if (filters.area) {
    query = query.ilike('area', `%${filters.area}%`)
  }
  if (filters.maxRent) {
    query = query.lte('monthly_rent_from', filters.maxRent)
  }
  if (filters.minRent) {
    query = query.gte('monthly_rent_from', filters.minRent)
  }
  if (filters.genderPreference) {
    query = query.in('gender_preference', [
      filters.genderPreference,
      'any',
    ])
  }
  if (filters.propertyTypes && filters.propertyTypes.length > 0) {
    query = query.in('property_type', filters.propertyTypes)
  }
  if (filters.amenities && filters.amenities.length > 0) {
    query = query.contains('amenities', filters.amenities)
  }

  const { data, error, count } = await query
    .range(offset, offset + limit - 1)
    .order('created_at', { ascending: false })

  if (error) throw new Error(`Failed to search properties: ${error.message}`)
  return { data, count: count ?? 0 }
}

export async function getOwnerProperties(ownerId: string) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })

  if (error)
    throw new Error(`Failed to fetch owner properties: ${error.message}`)
  return data
}

// ============ BED & ROOM QUERIES ============

export async function getPropertyBedMap(propertyId: string) {
  // Fetch floors with nested rooms and beds
  const { data: floors, error: floorsError } = await supabase
    .from('floors')
    .select(
      `
      *,
      rooms(
        *,
        beds(*)
      )
    `
    )
    .eq('property_id', propertyId)
    .order('floor_order', { ascending: true })

  if (floorsError)
    throw new Error(`Failed to fetch bed map: ${floorsError.message}`)
  return floors
}

export async function getBedStatus(bedId: string) {
  const { data, error } = await supabase
    .from('beds')
    .select('*')
    .eq('id', bedId)
    .single()

  if (error) throw new Error(`Failed to fetch bed status: ${error.message}`)
  return data
}

export async function updateBedStatus(
  bedId: string,
  status: 'available' | 'occupied' | 'reserved' | 'maintenance'
) {
  const { data, error } = await supabase
    .from('beds')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', bedId)
    .select()
    .single()

  if (error) throw new Error(`Failed to update bed status: ${error.message}`)
  return data
}

// ============ ENQUIRY QUERIES ============

export async function createEnquiry(
  seekerId: string,
  propertyId: string,
  bedId: string,
  channel: 'whatsapp' | 'call' | 'hold_request',
  message?: string
) {
  const { data, error } = await supabase
    .from('enquiries')
    .insert({
      seeker_id: seekerId,
      property_id: propertyId,
      bed_id: bedId,
      channel,
      message,
      status: 'new',
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to create enquiry: ${error.message}`)
  return data
}

export async function getOwnerEnquiries(ownerId: string) {
  const { data, error } = await supabase
    .from('enquiries')
    .select(
      `
      *,
      properties(id, title, owner_id),
      seeker:users(id, full_name, phone, email)
    `
    )
    .eq('properties.owner_id', ownerId)
    .neq('status', 'new')
    .order('created_at', { ascending: false })

  if (error)
    throw new Error(`Failed to fetch owner enquiries: ${error.message}`)
  return data
}

// ============ FAVORITE QUERIES ============

export async function addFavorite(userId: string, propertyId: string) {
  const { data, error } = await supabase
    .from('favorites')
    .insert({
      user_id: userId,
      property_id: propertyId,
    })
    .select()
    .single()

  if (error) throw new Error(`Failed to add favorite: ${error.message}`)
  return data
}

export async function removeFavorite(userId: string, propertyId: string) {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('property_id', propertyId)

  if (error) throw new Error(`Failed to remove favorite: ${error.message}`)
}

export async function getUserFavorites(userId: string) {
  const { data, error } = await supabase
    .from('favorites')
    .select('*, properties(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error)
    throw new Error(`Failed to fetch user favorites: ${error.message}`)
  return data
}

// ============ LANDMARK QUERIES ============

export async function getLandmarks() {
  const { data, error } = await supabase
    .from('landmarks')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw new Error(`Failed to fetch landmarks: ${error.message}`)
  return data
}
