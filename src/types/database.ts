/**
 * Database type definitions for Supabase tables
 * Generated from Supabase schema
 */

export type Database = {
  public: {
    Tables: {
      landmarks: {
        Row: {
          id: string
          name: string
          type: 'college' | 'company'
          latitude: number
          longitude: number
        }
        Insert: {
          id?: string
          name: string
          type: 'college' | 'company'
          latitude: number
          longitude: number
        }
        Update: {
          name?: string
          type?: 'college' | 'company'
          latitude?: number
          longitude?: number
        }
      }
      users: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          email: string | null
          role: 'seeker' | 'owner' | 'admin'
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          role?: 'seeker' | 'owner' | 'admin'
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          role?: 'seeker' | 'owner' | 'admin'
          avatar_url?: string | null
          created_at?: string
        }
      }
      properties: {
        Row: {
          id: string
          owner_id: string
          title: string
          property_type: string
          gender_preference: 'male' | 'female' | 'any'
          address: string | null
          area: string | null
          latitude: number | null
          longitude: number | null
          nearby_colleges: string[] | null
          nearby_companies: string[] | null
          monthly_rent_from: number | null
          security_deposit: number | null
          amenities: string[] | null
          photos: string[] | null
          videos: string[] | null
          rules: string | null
          is_verified: boolean
          is_approved: boolean
          status: 'pending' | 'approved' | 'rejected' | 'suspended'
          created_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          title: string
          property_type: string
          gender_preference?: 'male' | 'female' | 'any'
          address?: string | null
          area?: string | null
          latitude?: number | null
          longitude?: number | null
          nearby_colleges?: string[] | null
          nearby_companies?: string[] | null
          monthly_rent_from?: number | null
          security_deposit?: number | null
          amenities?: string[] | null
          photos?: string[] | null
          videos?: string[] | null
          rules?: string | null
          is_verified?: boolean
          is_approved?: boolean
          status?: 'pending' | 'approved' | 'rejected' | 'suspended'
          created_at?: string
        }
        Update: {
          owner_id?: string
          title?: string
          property_type?: string
          gender_preference?: 'male' | 'female' | 'any'
          address?: string | null
          area?: string | null
          latitude?: number | null
          longitude?: number | null
          nearby_colleges?: string[] | null
          nearby_companies?: string[] | null
          monthly_rent_from?: number | null
          security_deposit?: number | null
          amenities?: string[] | null
          photos?: string[] | null
          videos?: string[] | null
          rules?: string | null
          is_verified?: boolean
          is_approved?: boolean
          status?: 'pending' | 'approved' | 'rejected' | 'suspended'
        }
      }
      floors: {
        Row: {
          id: string
          property_id: string
          floor_name: string
          floor_order: number
        }
        Insert: {
          id?: string
          property_id: string
          floor_name: string
          floor_order: number
        }
        Update: {
          floor_name?: string
          floor_order?: number
        }
      }
      rooms: {
        Row: {
          id: string
          floor_id: string
          room_number: string
          sharing_type: 'single' | 'double' | 'triple' | 'four'
          ac_type: 'ac' | 'non_ac'
          attached_bathroom: boolean
          base_rent: number
        }
        Insert: {
          id?: string
          floor_id: string
          room_number: string
          sharing_type: 'single' | 'double' | 'triple' | 'four'
          ac_type: 'ac' | 'non_ac'
          attached_bathroom: boolean
          base_rent: number
        }
        Update: {
          room_number?: string
          sharing_type?: 'single' | 'double' | 'triple' | 'four'
          ac_type?: 'ac' | 'non_ac'
          attached_bathroom?: boolean
          base_rent?: number
        }
      }
      beds: {
        Row: {
          id: string
          room_id: string
          bed_label: string
          bed_type: 'single' | 'bunk_top' | 'bunk_bottom'
          status: 'available' | 'occupied' | 'reserved' | 'maintenance'
          rent_override: number | null
          updated_at: string
        }
        Insert: {
          id?: string
          room_id: string
          bed_label: string
          bed_type: 'single' | 'bunk_top' | 'bunk_bottom'
          status?: 'available' | 'occupied' | 'reserved' | 'maintenance'
          rent_override?: number | null
          updated_at?: string
        }
        Update: {
          bed_label?: string
          bed_type?: 'single' | 'bunk_top' | 'bunk_bottom'
          status?: 'available' | 'occupied' | 'reserved' | 'maintenance'
          rent_override?: number | null
          updated_at?: string
        }
      }
      enquiries: {
        Row: {
          id: string
          seeker_id: string
          property_id: string
          bed_id: string | null
          channel: 'whatsapp' | 'call' | 'hold_request'
          message: string | null
          status: 'new' | 'forwarded' | 'contacted' | 'converted' | 'closed'
          created_at: string
        }
        Insert: {
          id?: string
          seeker_id: string
          property_id: string
          bed_id?: string | null
          channel: 'whatsapp' | 'call' | 'hold_request'
          message?: string | null
          status?: 'new' | 'forwarded' | 'contacted' | 'converted' | 'closed'
          created_at?: string
        }
        Update: {
          channel?: 'whatsapp' | 'call' | 'hold_request'
          message?: string | null
          status?: 'new' | 'forwarded' | 'contacted' | 'converted' | 'closed'
        }
      }
      favorites: {
        Row: {
          user_id: string
          property_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          property_id: string
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          property_id: string
          user_id: string
          rating: number
          comment: string | null
          is_verified_stay: boolean
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          user_id: string
          rating: number
          comment?: string | null
          is_verified_stay?: boolean
          created_at?: string
        }
        Update: {
          rating?: number
          comment?: string | null
          is_verified_stay?: boolean
        }
      }
      reports: {
        Row: {
          id: string
          property_id: string
          reported_by: string
          reason: string
          status: 'open' | 'reviewed' | 'resolved'
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          reported_by: string
          reason: string
          status?: 'open' | 'reviewed' | 'resolved'
          created_at?: string
        }
        Update: {
          status?: 'open' | 'reviewed' | 'resolved'
        }
      }
    }
    Functions: {
      match_properties: {
        Args: {
          query_embedding: string | number[] | any
          match_threshold: number
          match_count: number
        }
        Returns: any[]
      }
    }
  }
}
