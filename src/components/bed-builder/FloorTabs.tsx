'use client'

import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { motion } from 'framer-motion'

export function FloorTabs() {
  const { floors, activeFloorId, setActiveFloor } = useBedBuilderStore()

  return (
    <div className="flex bg-glass-bg border-b border-glass-border overflow-x-auto no-scrollbar">
      {floors.map(floor => {
        const totalBeds = floor.beds.length
        const occupiedBeds = floor.beds.filter(b => b.status === 'occupied').length
        const occupancyRate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0
        const isActive = activeFloorId === floor.id

        return (
          <button
            key={floor.id}
            onClick={() => setActiveFloor(floor.id)}
            className={`relative px-6 py-4 min-w-[160px] text-left transition-colors ${
              isActive ? 'text-white' : 'text-ink-60 hover:text-white hover:bg-white/5'
            }`}
          >
            <div className="font-display text-sm">{floor.name}</div>
            <div className="flex justify-between text-xs mt-1 font-sans">
              <span>{occupiedBeds}/{totalBeds} Occupied</span>
            </div>
            
            {/* Occupancy Progress Bar */}
            <div className="w-full h-1 bg-glass-border mt-2 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-marigold"
                initial={{ width: 0 }}
                animate={{ width: `${occupancyRate}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>

            {/* Active Indicator */}
            {isActive && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-marigold"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        )
      })}
      
      {/* Add Floor Button */}
      <button className="px-6 py-4 text-ink-60 hover:text-white transition-colors flex items-center justify-center border-l border-glass-border border-dashed">
        + Add Floor
      </button>
    </div>
  )
}
