'use client'

import { Room, Bed } from './types'
import { BedTile } from './BedTile'
import { motion } from 'framer-motion'
import { formatRupees } from '@/lib/utils'

interface RoomBlockProps {
  room: Room
  selectedBedId?: string
  onBedSelect?: (bed: Bed) => void
  recentlyUpdatedBedIds?: string[]
}

/**
 * RoomBlock - Groups beds for a single room
 * Displays:
 * - Room number and info (AC, sharing, bathroom)
 * - Grid of beds within the room
 * - Base rent info
 */
export function RoomBlock({
  room,
  selectedBedId,
  onBedSelect,
  recentlyUpdatedBedIds = [],
}: RoomBlockProps) {
  // Calculate available beds count
  const availableBeds = room.beds.filter((b) => b.status === 'available').length

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Room Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Room {room.roomNumber}</h3>
          <p className="text-sm text-gray-600">
            {room.sharing === 'single'
              ? 'Single Room'
              : room.sharing === 'double'
                ? '2-Sharing'
                : room.sharing === 'triple'
                  ? '3-Sharing'
                  : '4-Sharing'}
            • {room.ac === 'ac' ? 'AC' : 'Non-AC'} •{' '}
            {room.attached_bathroom ? 'Attached Bath' : 'Common Bath'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">From</p>
          <p className="text-lg font-bold text-primary-600">
            {formatRupees(room.base_rent)}
          </p>
        </div>
      </div>

      {/* Availability Badge */}
      {availableBeds > 0 && (
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-bed-available" />
          <span className="text-xs font-medium text-gray-600">
            {availableBeds} bed{availableBeds > 1 ? 's' : ''} available
          </span>
        </div>
      )}

      {/* Beds Grid */}
      <div className="grid gap-3">
        {room.beds.length <= 2 ? (
          // Single row for 1-2 beds
          <div className="flex gap-3">
            {room.beds.map((bed) => (
              <BedTile
                key={bed.id}
                bed={bed}
                isSelected={selectedBedId === bed.id}
                isRecentlyUpdated={recentlyUpdatedBedIds.includes(bed.id)}
                onSelect={onBedSelect}
              />
            ))}
          </div>
        ) : (
          // Grid for 3+ beds
          <div className="grid grid-cols-3 gap-3">
            {room.beds.map((bed) => (
              <BedTile
                key={bed.id}
                bed={bed}
                isSelected={selectedBedId === bed.id}
                isRecentlyUpdated={recentlyUpdatedBedIds.includes(bed.id)}
                onSelect={onBedSelect}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bed Type Info (if bunk beds) */}
      {room.beds.some((b) => b.bedType !== 'single') && (
        <p className="text-xs text-gray-500">
          ℹ️ Room includes bunk beds (top/bottom bunks)
        </p>
      )}
    </motion.div>
  )
}

export default RoomBlock
