/**
 * Types for the Bed Map component and related features
 */

/**
 * Bed status - determines color and availability
 */
export type BedStatus = 'available' | 'occupied' | 'reserved' | 'maintenance'

/**
 * Bed type determines visual representation
 */
export type BedType = 'single' | 'bunk_top' | 'bunk_bottom'

/**
 * Individual bed data structure
 */
export interface Bed {
  id: string
  bedLabel: string
  bedType: BedType
  status: BedStatus
  rent: number
  updatedAt: string
}

/**
 * Room data structure containing beds
 */
export interface Room {
  id: string
  roomNumber: string
  sharing: 'single' | 'double' | 'triple' | 'four'
  ac: 'ac' | 'non_ac'
  attached_bathroom: boolean
  base_rent: number
  beds: Bed[]
}

/**
 * Floor data structure containing rooms
 */
export interface Floor {
  id: string
  floor_name: string
  floor_order: number
  rooms: Room[]
}

/**
 * Complete bed map structure for a property
 */
export interface BedMapData {
  propertyId: string
  floors: Floor[]
}

/**
 * Bed detail sheet data - what shows when user taps a bed
 */
export interface BedDetailData {
  bed: Bed
  room: Room
  floor: Floor
  property: {
    title: string
    ownerPhone: string
    ownerEmail: string
  }
}

/**
 * Bed status color mapping
 */
export const BED_STATUS_COLORS: Record<BedStatus, string> = {
  available: '#22c55e', // Green
  occupied: '#ef4444', // Red
  reserved: '#eab308', // Yellow
  maintenance: '#9ca3af', // Gray
}

/**
 * Bed status labels for display
 */
export const BED_STATUS_LABELS: Record<BedStatus, string> = {
  available: 'Available',
  occupied: 'Occupied',
  reserved: 'Reserved',
  maintenance: 'Maintenance',
}

/**
 * Sharing type labels
 */
export const SHARING_TYPE_LABELS: Record<string, string> = {
  single: 'Single Room',
  double: '2-Sharing',
  triple: '3-Sharing',
  four: '4-Sharing',
}
