'use client'

import { motion } from 'framer-motion'
import { Bed, BedStatus, BED_STATUS_COLORS, BED_STATUS_LABELS } from './types'
import { useCallback, useState } from 'react'

interface BedTileProps {
  bed: Bed
  isSelected?: boolean
  isRecentlyUpdated?: boolean
  onSelect?: (bed: Bed) => void
}

/**
 * BedTile - Individual bed visual (like a movie ticket seat)
 * Features:
 * - Color-coded by status
 * - Pulse animation on recently updated beds
 * - Tap/click to select
 * - Keyboard accessible
 * - Full ARIA labels for accessibility
 */
export function BedTile({
  bed,
  isSelected = false,
  isRecentlyUpdated = false,
  onSelect,
}: BedTileProps) {
  const [isFocused, setIsFocused] = useState(false)

  // Check if bed is bookable
  const isAvailable = bed.status === 'available'
  const isClickable = isAvailable && onSelect

  // Get status color
  const statusColor = BED_STATUS_COLORS[bed.status as BedStatus]

  // Handle selection
  const handleClick = useCallback(() => {
    if (isClickable) {
      onSelect?.(bed)
    }
  }, [bed, isClickable, onSelect])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && isClickable) {
        e.preventDefault()
        handleClick()
      }
    },
    [isClickable, handleClick]
  )

  // Determine if bed should pulse (recently booked/updated)
  const shouldPulse = isRecentlyUpdated && bed.status === 'occupied'

  // Aria label for accessibility
  const ariaLabel = `Bed ${bed.bedLabel}, Room, ${BED_STATUS_LABELS[bed.status as BedStatus]}, ${isAvailable ? `₹${bed.rent}/month` : 'Not available'}`

  return (
    <motion.button
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={isClickable ? { scale: 1.05 } : {}}
      whileTap={isClickable ? { scale: 0.95 } : {}}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      disabled={!isClickable}
      aria-label={ariaLabel}
      aria-pressed={isSelected}
      aria-disabled={!isClickable}
      className={`
        relative h-16 w-16 rounded-lg border-2 transition-all
        ${
          isSelected
            ? 'border-primary-500 ring-2 ring-primary-300'
            : 'border-gray-300'
        }
        ${isFocused && isClickable ? 'ring-2 ring-primary-400' : ''}
        ${isClickable ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed'}
        ${shouldPulse ? 'animate-pulse-glow' : ''}
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400
      `}
      style={{
        backgroundColor: statusColor,
        opacity: isClickable ? 1 : 0.7,
      }}
    >
      {/* Bed label */}
      <span className="flex h-full items-center justify-center font-bold text-white drop-shadow-md">
        {bed.bedLabel}
      </span>

      {/* Selected indicator (blue ring) */}
      {isSelected && (
        <motion.div
          layoutId={`selected-ring-${bed.id}`}
          className="absolute -inset-1 rounded-lg border-2 border-primary-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}

      {/* Recently updated glow */}
      {shouldPulse && (
        <motion.div
          className="absolute -inset-2 rounded-lg border-2 border-bed-occupied"
          animate={{
            boxShadow: [
              '0 0 0 0 rgba(239, 68, 68, 0.7)',
              '0 0 0 8px rgba(239, 68, 68, 0)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Accessibility info on hover/focus */}
      {(isFocused || isSelected) && isClickable && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white"
        >
          ₹{bed.rent}/month
        </motion.div>
      )}
    </motion.button>
  )
}

export default BedTile
