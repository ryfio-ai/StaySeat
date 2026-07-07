'use client'

import { BED_STATUS_LABELS } from './types'

/**
 * BedMapLegend - Displays color legend for bed statuses
 * Shows: Available (green), Occupied (red), Reserved (yellow), Maintenance (gray)
 * Similar to ticket booking apps' color coding
 */
export function BedMapLegend() {
  const statuses = ['available', 'occupied', 'reserved', 'maintenance'] as const

  const colors: Record<string, string> = {
    available: 'bg-bed-available',
    occupied: 'bg-red-500',
    reserved: 'bg-bed-reserved',
    maintenance: 'bg-gray-400',
  }

  return (
    <div className="mb-6 flex flex-wrap gap-4 rounded-lg bg-gray-50 p-4">
      {statuses.map((status) => (
        <div key={status} className="flex items-center gap-2">
          <div
            className={`h-6 w-6 rounded ${colors[status]} border-2 border-gray-300 transition-all`}
            aria-label={BED_STATUS_LABELS[status]}
          />
          <span className="text-sm font-medium text-gray-700">
            {BED_STATUS_LABELS[status]}
          </span>
        </div>
      ))}
    </div>
  )
}

export default BedMapLegend
