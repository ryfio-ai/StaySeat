'use client'

import { Floor } from './types'
import { motion } from 'framer-motion'

interface FloorTabsProps {
  floors: Floor[]
  selectedFloorId: string
  onFloorSelect: (floorId: string) => void
}

/**
 * FloorTabs - Allows switching between floors
 * Similar to selecting upper/lower deck on RedBus or flight seat selection
 * Displays floor name/number with active indicator
 */
export function FloorTabs({
  floors,
  selectedFloorId,
  onFloorSelect,
}: FloorTabsProps) {
  if (floors.length === 0) return null

  return (
    <div className="mb-6 flex gap-2 overflow-x-auto pb-2 sm:gap-3">
      {floors.map((floor) => {
        const isSelected = floor.id === selectedFloorId
        const roomCount = floor.rooms.length
        const bedCount = floor.rooms.reduce((acc, room) => acc + room.beds.length, 0)

        return (
          <motion.button
            key={floor.id}
            onClick={() => onFloorSelect(floor.id)}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
            className={`
              relative flex-shrink-0 rounded-lg px-4 py-2 font-medium transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
              ${
                isSelected
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
            aria-pressed={isSelected}
            aria-label={`${floor.floor_name} - ${roomCount} room${roomCount > 1 ? 's' : ''}, ${bedCount} beds`}
          >
            <span className="flex flex-col items-center">
              <span className="text-sm">{floor.floor_name}</span>
              <span className="text-xs opacity-75">
                {bedCount} bed{bedCount > 1 ? 's' : ''}
              </span>
            </span>

            {/* Active indicator */}
            {isSelected && (
              <motion.div
                layoutId="floor-tab-active"
                className="absolute bottom-0 left-0 right-0 h-1 rounded-t-lg bg-primary-300"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
            )}
          </motion.button>
        )
      })}
    </div>
  )
}

export default FloorTabs
