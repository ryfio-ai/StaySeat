'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { Bed, Room, Floor, BED_STATUS_LABELS } from './types'
import { formatRupees } from '@/lib/utils'

interface BedDetailSheetProps {
  isOpen: boolean
  bed?: Bed
  room?: Room
  floor?: Floor
  propertyTitle?: string
  onClose: () => void
  onEnquire?: (bedId: string, channel: 'whatsapp' | 'call') => void
  onHold?: (bedId: string) => void
}

/**
 * BedDetailSheet - Slide-up panel showing bed details
 * Displays:
 * - Bed, room, and floor info
 * - Rent and deposit
 * - Bed type and amenities
 * - Action buttons (Enquire, Hold)
 *
 * Similar to: Movie ticket selection panel, hotel booking details
 */
export function BedDetailSheet({
  isOpen,
  bed,
  room,
  floor,
  propertyTitle,
  onClose,
  onEnquire,
  onHold,
}: BedDetailSheetProps) {
  if (!bed || !room || !floor) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white"
          >
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
              <h2 className="text-lg font-bold text-gray-900">Bed Details</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-full p-2 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-6 px-4 py-6 sm:px-6">
              {/* Property Title */}
              {propertyTitle && (
                <div>
                  <p className="text-sm text-gray-600">Property</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {propertyTitle}
                  </p>
                </div>
              )}

              {/* Location */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-medium text-gray-600">FLOOR</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {floor.floor_name}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-600">ROOM</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {room.roomNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-600">BED</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {bed.bedLabel}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{
                    backgroundColor:
                      bed.status === 'available'
                        ? '#22c55e'
                        : bed.status === 'occupied'
                          ? '#ef4444'
                          : '#eab308',
                  }}
                />
                <span className="font-medium text-gray-900">
                  {BED_STATUS_LABELS[bed.status]}
                </span>
              </div>

              {/* Pricing */}
              <div className="space-y-2 rounded-lg bg-gray-50 p-4">
                <div className="flex justify-between">
                  <span className="text-gray-700">Monthly Rent</span>
                  <span className="font-bold text-gray-900">
                    {formatRupees(bed.rent)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2 text-xs text-gray-600">
                  Security deposit typically 2-3 months rent
                </div>
              </div>

              {/* Room Details */}
              <div className="space-y-2 rounded-lg border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900">Room Details</h3>
                <div className="space-y-1 text-sm text-gray-700">
                  <p>
                    • Sharing:{' '}
                    {room.sharing === 'single'
                      ? 'Single'
                      : room.sharing === 'double'
                        ? '2-Sharing'
                        : room.sharing === 'triple'
                          ? '3-Sharing'
                          : '4-Sharing'}
                  </p>
                  <p>• {room.ac === 'ac' ? 'AC' : 'Non-AC'} Room</p>
                  <p>
                    •{' '}
                    {room.attached_bathroom
                      ? 'Attached Bathroom'
                      : 'Common Bathroom'}
                  </p>
                  <p>• Bed Type: {bed.bedType === 'single' ? 'Single' : 'Bunk Bed'}</p>
                </div>
              </div>

              {/* Contact Note */}
              <div className="rounded-lg bg-primary-50 p-4 text-sm text-primary-900">
                <p className="font-medium">✓ Direct Owner Contact</p>
                <p className="mt-1 text-xs">
                  Connect directly with the property owner. WhatsApp for quick
                  response.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => onEnquire?.(bed.id, 'whatsapp')}
                  className="flex items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-3 font-semibold text-white hover:bg-green-600 transition-colors"
                >
                  <span>💬</span> WhatsApp Owner
                </button>
                <button
                  onClick={() => onEnquire?.(bed.id, 'call')}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-3 font-semibold text-white hover:bg-blue-600 transition-colors"
                >
                  <span>📞</span> Call Owner
                </button>
              </div>

              {/* Hold Bed CTA */}
              <button
                onClick={() => onHold?.(bed.id)}
                className="w-full rounded-lg border-2 border-primary-600 px-4 py-3 font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
              >
                🕐 Request to Hold Bed (24 Hours)
              </button>

              {/* Safety Note */}
              <div className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-900">
                <p className="font-medium">Safety Tip:</p>
                <p>
                  Always visit the property before finalizing. Verify owner
                  details and documents.
                </p>
              </div>
            </div>

            {/* Bottom padding for mobile */}
            <div className="h-6" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default BedDetailSheet
