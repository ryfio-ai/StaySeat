'use client'

import { useEffect } from 'react'
import { BedBuilderCanvas } from '@/components/bed-builder/BedBuilderCanvas'
import { BedBuilderToolbar } from '@/components/bed-builder/BedBuilderToolbar'
import { FloorTabs } from '@/components/bed-builder/FloorTabs'
import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { useRealtimeBedSync } from '@/hooks/useRealtimeBedSync'
import { PageTransition } from '@/components/ui/PageTransition'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function OwnerBedBuilderPage({ params }: { params: { propertyId: string } }) {
  const { floors, saveHistory, setActiveFloor } = useBedBuilderStore()
  
  useRealtimeBedSync(params.propertyId)

  // Initialize with some dummy data if empty for demonstration
  useEffect(() => {
    if (floors.length === 0) {
      useBedBuilderStore.setState({
        floors: [
          {
            id: 'floor_1',
            propertyId: params.propertyId,
            name: 'Ground Floor',
            order: 1,
            width: 1200,
            height: 800,
            rooms: [
              { id: 'r1', floorId: 'floor_1', x: 100, y: 100, width: 300, height: 400, label: 'Room 101', sharingType: 'double' }
            ],
            beds: [
              { id: 'b1', roomId: 'r1', x: 120, y: 120, width: 60, height: 100, number: '101-A', status: 'available', price: 6000 },
              { id: 'b2', roomId: 'r1', x: 200, y: 120, width: 60, height: 100, number: '101-B', status: 'occupied', price: 6000 }
            ]
          }
        ],
        activeFloorId: 'floor_1'
      })
      saveHistory()
    }
  }, [floors.length, params.propertyId, saveHistory])

  return (
    <PageTransition className="h-screen flex flex-col bg-paper overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-glass-bg border-b border-glass-border flex items-center px-6 justify-between backdrop-blur-lg z-20">
        <div className="flex items-center gap-4">
          <Link href="/owner/dashboard" className="text-ink-60 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <h1 className="text-xl font-display text-white">Visual Bed Builder</h1>
          <div className="px-3 py-1 bg-marigold/10 text-marigold rounded-full text-xs font-bold border border-marigold/20">
            OWNER MODE
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        <BedBuilderToolbar />
        
        <div className="flex-1 flex flex-col relative">
          <FloorTabs />
          <div className="flex-1 relative cursor-crosshair">
            <BedBuilderCanvas isOwner={true} />
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
