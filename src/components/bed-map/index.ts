/**
 * Bed Map Component Exports
 * Core UI for visual bed selection (BookMyShow-style)
 */

export { BedMap } from './BedMap'
export { BedMapLegend } from './BedMapLegend'
export { BedTile } from './BedTile'
export { RoomBlock } from './RoomBlock'
export { FloorTabs } from './FloorTabs'
export { BedDetailSheet } from './BedDetailSheet'
export { useRealtimeBedStatus } from './useRealtimeBedStatus'

// Types
export type {
  BedStatus,
  BedType,
  Bed,
  Room,
  Floor,
  BedMapData,
  BedDetailData,
} from './types'

export { BED_STATUS_COLORS, BED_STATUS_LABELS, SHARING_TYPE_LABELS } from './types'

// Mock data for development
export { MOCK_BED_MAP, MOCK_BED_MAP_GIRLS_HOSTEL } from './mock-data'
