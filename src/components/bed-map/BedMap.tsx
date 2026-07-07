'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { BedMapData, Bed, Floor } from './types'
import { BedMapLegend } from './BedMapLegend'
import { FloorTabs } from './FloorTabs'
import { RoomBlock } from './RoomBlock'
import { BedDetailSheet } from './BedDetailSheet'

interface BedMapProps {
  data: BedMapData
  propertyTitle?: string
  onBedSelect?: (bed: Bed, floor: Floor) => void
  onEnquire?: (bedId: string, channel: 'whatsapp' | 'call') => void
  onHold?: (bedId: string) => void
  isLoading?: boolean
}

/**
 * BedMap - Main component for visual bed selection
 * The centerpiece feature of StaySeat
 *
 * Features:
 * - Floor tabs (like bus upper/lower deck)
 * - Room blocks grouped by floor
 * - Individual bed tiles with colors
 * - Slide-up detail sheet on bed selection
 * - Real-time status updates (via Realtime hook in Phase 5)
 * - Accessibility and mobile-first design
 *
 * Usage:
 * ```tsx
 * <BedMap
 *   data={mockBedMapData}
 *   propertyTitle="Cozy Boys PG"
 *   onBedSelect={handleBedSelect}
 * />
 * ```
 */
export function BedMap({
  data,
  propertyTitle,
  onBedSelect,
  onEnquire,
  onHold,
  isLoading = false,
}: BedMapProps) {
  // State management
  const [selectedFloorId, setSelectedFloorId] = useState<string>(
    data.floors[0]?.id || ''
  )
  const [selectedBedId, setSelectedBedId] = useState<string | undefined>()
  const [detailSheetOpen, setDetailSheetOpen] = useState(false)

  // Recently updated beds (for pulse animation)
  // In Phase 5, this will be managed by Realtime subscription
  const [recentlyUpdatedBedIds, setRecentlyUpdatedBedIds] = useState<string[]>([])

  // Get current floor
  const currentFloor = useMemo(
    () => data.floors.find((f) => f.id === selectedFloorId),
    [data.floors, selectedFloorId]
  )

  // Get selected bed and room info for detail sheet
  const selectedBedData = useMemo(() => {
    if (!selectedBedId || !currentFloor) return null
    for (const room of currentFloor.rooms) {
      const bed = room.beds.find((b) => b.id === selectedBedId)
      if (bed) return { bed, room, floor: currentFloor }
    }
    return null
  }, [selectedBedId, currentFloor])

  // Handle bed selection
  const handleBedSelect = useCallback(
    (bed: Bed) => {
      setSelectedBedId(bed.id)
      setDetailSheetOpen(true)
      onBedSelect?.(bed, currentFloor!)

      // Show pulse animation for 3 seconds
      if (!recentlyUpdatedBedIds.includes(bed.id)) {
        setRecentlyUpdatedBedIds((prev) => [...prev, bed.id])
        setTimeout(() => {
          setRecentlyUpdatedBedIds((prev) =>
            prev.filter((id) => id !== bed.id)
          )
        }, 3000)
      }
    },
    [currentFloor, recentlyUpdatedBedIds, onBedSelect]
  )

  // Handle close detail sheet
  const handleCloseDetailSheet = useCallback(() => {
    setDetailSheetOpen(false)
    // Keep selected bed ID for re-opening if needed
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded bg-gray-200" />
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      </div>
    )
  }

  if (!currentFloor || data.floors.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
        <p className="text-gray-600">No floors available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Legend */}
      <BedMapLegend />

      {/* Floor Tabs */}
      {data.floors.length > 0 && (
        <FloorTabs
          floors={data.floors}
          selectedFloorId={selectedFloorId}
          onFloorSelect={setSelectedFloorId}
        />
      )}

      {/* Rooms Grid */}
      <motion.div
        layout
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {currentFloor.rooms.map((room) => (
          <RoomBlock
            key={room.id}
            room={room}
            selectedBedId={selectedBedId}
            onBedSelect={handleBedSelect}
            recentlyUpdatedBedIds={recentlyUpdatedBedIds}
          />
        ))}
      </motion.div>

      {/* Empty state */}
      {currentFloor.rooms.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <p className="text-gray-600">No rooms on this floor</p>
        </div>
      )}

      {/* Availability summary */}
      <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-medium">
          💡 Tip: Click on any green bed to view details and enquire
        </p>
      </div>

      {/* Detail Sheet */}
      {selectedBedData && (
        <BedDetailSheet
          isOpen={detailSheetOpen}
          bed={selectedBedData.bed}
          room={selectedBedData.room}
          floor={selectedBedData.floor}
          propertyTitle={propertyTitle}
          onClose={handleCloseDetailSheet}
          onEnquire={onEnquire}
          onHold={onHold}
        />
      )}
    </div>
  )
}

export default BedMap
