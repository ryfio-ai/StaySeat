'use client'

import React, { useRef, useState, useEffect } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { Bed, Room } from '@/types/bed-builder'

export function BedBuilderCanvas({ isOwner = true, onBedClick }: { isOwner?: boolean, onBedClick?: (bed: Bed) => void }) {
  const { floors, activeFloorId, toolMode, dragState, setDragState, commitDrag, selectedId } = useBedBuilderStore()
  const svgRef = useRef<SVGSVGElement>(null)
  
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0 })

  const activeFloor = floors.find(f => f.id === activeFloorId)

  // Zoom/Pan handlers
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault()
      const zoomChange = e.deltaY > 0 ? 0.9 : 1.1
      setZoom(z => Math.max(0.5, Math.min(3, z * zoomChange)))
    } else {
      setPan(p => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }))
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (toolMode === 'select' && !dragState.isDragging) {
      setIsPanning(true)
      panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
    }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y })
    }
    
    if (dragState.isDragging) {
      // Calculate SVG coordinates
      const CTM = svgRef.current?.getScreenCTM()
      if (CTM) {
        const x = (e.clientX - CTM.e) / CTM.a
        const y = (e.clientY - CTM.f) / CTM.d
        setDragState({
          currentX: x - dragState.offsetX,
          currentY: y - dragState.offsetY
        })
      }
    }
  }

  const handlePointerUp = () => {
    setIsPanning(false)
    if (dragState.isDragging) {
      commitDrag()
    }
  }

  // SVG Definitions
  const defs = (
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--hairline)" strokeWidth="0.5" />
      </pattern>
      <linearGradient id="bed-available" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--bed-available)" stopOpacity="0.3" />
        <stop offset="100%" stopColor="var(--bed-available)" stopOpacity="0.1" />
      </linearGradient>
      <linearGradient id="bed-occupied" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="var(--bed-occupied)" stopOpacity="0.4" />
        <stop offset="100%" stopColor="var(--bed-occupied)" stopOpacity="0.2" />
      </linearGradient>
      {/* Add more gradients/filters here */}
    </defs>
  )

  if (!activeFloor) {
    return <div className="w-full h-full flex items-center justify-center text-ink-60">Select a floor to build</div>
  }

  return (
    <div className="relative w-full h-full bg-paper overflow-hidden select-none touch-none">
      <svg
        ref={svgRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {defs}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          <rect width="10000" height="10000" x="-5000" y="-5000" fill="url(#grid)" />
          
          <g id="floor-container">
            {activeFloor.rooms.map(room => (
              <RoomNode key={room.id} room={room} isOwner={isOwner} />
            ))}
            {activeFloor.beds.map(bed => (
              <BedNode key={bed.id} bed={bed} isOwner={isOwner} onBedClick={onBedClick} />
            ))}
            
            {/* Render dragged clone */}
            {dragState.isDragging && dragState.itemId && (
              <g transform={`translate(${dragState.currentX}, ${dragState.currentY})`} opacity={0.5}>
                {dragState.itemType === 'bed' ? (
                  <rect width="60" height="100" fill="url(#bed-available)" stroke="var(--marigold)" strokeWidth="2" rx="4" />
                ) : (
                  <rect width="200" height="200" fill="transparent" stroke="var(--marigold)" strokeWidth="2" strokeDasharray="4" />
                )}
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  )
}

function RoomNode({ room, isOwner }: { room: Room, isOwner: boolean }) {
  return (
    <g transform={`translate(${room.x}, ${room.y})`}>
      <rect width={room.width} height={room.height} fill="transparent" stroke="var(--ink-30)" strokeWidth="2" />
      <text x="10" y="20" className="text-xs font-mono fill-ink-30">{room.label}</text>
    </g>
  )
}

function BedNode({ bed, isOwner, onBedClick }: { bed: Bed, isOwner: boolean, onBedClick?: (bed: Bed) => void }) {
  const { setDragState, toolMode } = useBedBuilderStore()
  
  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    if (isOwner && toolMode === 'select') {
      const svg = e.target as SVGElement
      const CTM = svg.ownerSVGElement?.getScreenCTM()
      if (CTM) {
        const x = (e.clientX - CTM.e) / CTM.a
        const y = (e.clientY - CTM.f) / CTM.d
        setDragState({
          isDragging: true,
          itemType: 'bed',
          itemId: bed.id,
          startX: bed.x,
          startY: bed.y,
          currentX: bed.x,
          currentY: bed.y,
          offsetX: x - bed.x,
          offsetY: y - bed.y
        })
      }
    } else if (!isOwner && bed.status === 'available' && onBedClick) {
      onBedClick(bed)
    }
  }

  const fill = bed.status === 'occupied' ? 'url(#bed-occupied)' : 'url(#bed-available)'
  const stroke = bed.status === 'occupied' ? 'var(--bed-occupied)' : 'var(--bed-available)'

  return (
    <g 
      transform={`translate(${bed.x}, ${bed.y})`}
      onPointerDown={handlePointerDown}
      className={isOwner && toolMode === 'select' ? 'cursor-grab' : 'cursor-pointer'}
    >
      <rect width={bed.width} height={bed.height} fill={fill} stroke={stroke} strokeWidth="2" rx="4" />
      <rect x="5" y="5" width={bed.width - 10} height="20" fill="var(--paper)" opacity="0.8" rx="2" />
      <text x={bed.width / 2} y={bed.height / 2} textAnchor="middle" dominantBaseline="middle" className="text-sm font-display fill-ink-navy">
        {bed.number}
      </text>
    </g>
  )
}
