'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Bed } from '@/types/bed-builder'
import { CheckCircle2, User, Wrench } from 'lucide-react'

interface TooltipProps {
  bed: Bed | null
  mouseX: number
  mouseY: number
}

export function BedBuilderTooltip({ bed, mouseX, mouseY }: TooltipProps) {
  if (!bed) return null

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'available': return { color: 'text-bed-available', bg: 'bg-bed-available/10', icon: CheckCircle2, label: 'Available' }
      case 'occupied': return { color: 'text-bed-occupied', bg: 'bg-bed-occupied/10', icon: User, label: 'Occupied' }
      case 'maintenance': return { color: 'text-bed-maintenance', bg: 'bg-bed-maintenance/10', icon: Wrench, label: 'Maintenance' }
      default: return { color: 'text-ink-60', bg: 'bg-ink-30/10', icon: CheckCircle2, label: 'Unknown' }
    }
  }

  const config = getStatusConfig(bed.status)
  const Icon = config.icon

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed z-50 pointer-events-none"
        style={{ left: mouseX + 16, top: mouseY + 16 }}
      >
        <div className="bg-glass-bg border border-glass-border backdrop-blur-xl rounded-xl p-4 shadow-ticket min-w-[200px]">
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-white font-display text-lg">{bed.number}</div>
              <div className="text-ink-60 text-xs">4 Sharing Room</div>
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${config.bg} ${config.color}`}>
              <Icon size={12} />
              {config.label}
            </div>
          </div>
          
          <div className="border-t border-glass-border pt-3 flex justify-between items-end">
            <div>
              <div className="text-ink-60 text-xs mb-1">Monthly Rent</div>
              <div className="text-marigold font-mono text-xl font-bold">₹{bed.price}</div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
