'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  hoverEffect?: boolean
}

export function GlassCard({ children, className = '', onClick, hoverEffect = false }: GlassCardProps) {
  const baseClasses = 'bg-glass-bg border border-glass-border backdrop-blur-md rounded-2xl p-6 shadow-ticket overflow-hidden'
  const hoverClasses = hoverEffect ? 'hover:-translate-y-1 hover:shadow-xl hover:border-marigold/30 transition-all duration-300' : ''
  const cursorClass = onClick ? 'cursor-pointer' : ''

  return (
    <motion.div
      whileHover={hoverEffect ? { y: -5, scale: 1.01 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`${baseClasses} ${hoverClasses} ${cursorClass} ${className}`}
    >
      {children}
    </motion.div>
  )
}
