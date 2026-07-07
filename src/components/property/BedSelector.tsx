'use client'

import { useState, useEffect } from 'react'
import { Database } from '@/types/database'
import { supabase } from '@/lib/supabase/client'
import { CheckCircle2, XCircle, Clock, AlertTriangle, ArrowRight } from 'lucide-react'

type Bed = Database['public']['Tables']['beds']['Row']
type Room = Database['public']['Tables']['rooms']['Row'] & { beds: Bed[] }
type Floor = Database['public']['Tables']['floors']['Row'] & { rooms: Room[] }

interface BedSelectorProps {
  propertyId: string
  initialBedMap: Floor[]
}

export default function BedSelector({ propertyId, initialBedMap }: BedSelectorProps) {
  const [floors, setFloors] = useState<Floor[]>(initialBedMap)
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(initialBedMap[0]?.id || null)
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null)

  // Realtime subscription for bed status updates
  useEffect(() => {
    // We subscribe to the beds table
    // We only care about beds in our current property's rooms
    const allRoomIds = floors.flatMap(f => f.rooms.map(r => r.id))
    
    if (allRoomIds.length === 0) return

    const channel = supabase
      .channel(`property-${propertyId}-beds`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'beds',
          // Note: Supabase realtime filter syntax is column=eq.value
          // Filtering by an array of room_ids requires IN, which is supported
          filter: `room_id=in.(${allRoomIds.join(',')})`
        },
        (payload) => {
          const updatedBed = payload.new as Bed
          
          setFloors(currentFloors => {
            return currentFloors.map(floor => ({
              ...floor,
              rooms: floor.rooms.map(room => ({
                ...room,
                beds: room.beds.map(bed => 
                  bed.id === updatedBed.id ? { ...bed, status: updatedBed.status } : bed
                )
              }))
            }))
          })

          // Clear selection if the bed was taken
          if (selectedBed?.id === updatedBed.id && updatedBed.status !== 'available') {
            setSelectedBed(null)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [propertyId, floors, selectedBed])

  const selectedFloor = floors.find(f => f.id === selectedFloorId)

  const handleBedClick = (bed: Bed) => {
    if (bed.status === 'available') {
      setSelectedBed(bed)
    }
  }

  if (floors.length === 0) {
    return <div className="p-8 text-center text-gray-500">No rooms available at this property.</div>
  }

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Select your Bed</h2>
        <p className="text-sm text-gray-600">
          Pick a bed just like booking a movie ticket. Live availability is shown below.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-sm">
        <div className="flex items-center"><div className="w-4 h-4 rounded-full bg-green-100 border-2 border-green-500 mr-2" /> Available</div>
        <div className="flex items-center"><div className="w-4 h-4 rounded-full bg-gray-200 border-2 border-gray-400 mr-2" /> Occupied</div>
        <div className="flex items-center"><div className="w-4 h-4 rounded-full bg-yellow-100 border-2 border-yellow-500 mr-2" /> Reserved</div>
      </div>

      {/* Floor Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
        {floors.map(floor => (
          <button
            key={floor.id}
            onClick={() => setSelectedFloorId(floor.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
              selectedFloorId === floor.id 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {floor.floor_name}
          </button>
        ))}
      </div>

      {/* Rooms and Beds Grid */}
      <div className="space-y-6">
        {selectedFloor?.rooms.map(room => (
          <div key={room.id} className="border border-gray-200 rounded-2xl p-4 md:p-6 bg-gray-50/50">
            <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Room {room.room_number}</h3>
                <p className="text-sm text-gray-500 capitalize">{room.sharing_type} sharing • {room.ac_type === 'ac' ? 'AC' : 'Non-AC'}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">₹{room.base_rent}/mo</p>
                {room.attached_bathroom && <p className="text-xs text-gray-500">Attached Bath</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {room.beds.sort((a, b) => a.bed_label.localeCompare(b.bed_label)).map(bed => {
                const isSelected = selectedBed?.id === bed.id
                let bgClass = 'bg-white border-gray-200'
                let textClass = 'text-gray-900'
                let cursorClass = 'cursor-pointer hover:border-green-500 hover:shadow-md'
                let icon = <CheckCircle2 className="w-5 h-5 text-green-500 mb-1" />

                if (bed.status === 'occupied') {
                  bgClass = 'bg-gray-100 border-gray-300 opacity-60'
                  textClass = 'text-gray-500'
                  cursorClass = 'cursor-not-allowed'
                  icon = <XCircle className="w-5 h-5 text-gray-400 mb-1" />
                } else if (bed.status === 'reserved') {
                  bgClass = 'bg-yellow-50 border-yellow-200'
                  textClass = 'text-yellow-700'
                  cursorClass = 'cursor-not-allowed'
                  icon = <Clock className="w-5 h-5 text-yellow-500 mb-1" />
                } else if (bed.status === 'maintenance') {
                  bgClass = 'bg-red-50 border-red-200 opacity-60'
                  textClass = 'text-red-700'
                  cursorClass = 'cursor-not-allowed'
                  icon = <AlertTriangle className="w-5 h-5 text-red-500 mb-1" />
                }

                if (isSelected) {
                  bgClass = 'bg-green-50 border-green-500 ring-2 ring-green-500 ring-offset-2'
                }

                return (
                  <div
                    key={bed.id}
                    onClick={() => handleBedClick(bed)}
                    className={`relative p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center ${bgClass} ${textClass} ${cursorClass}`}
                  >
                    {icon}
                    <span className="font-bold text-lg">{bed.bed_label}</span>
                    <span className="text-xs capitalize mt-1 opacity-70 text-center">
                      {bed.bed_type.replace('_', ' ')}
                    </span>
                    {bed.rent_override && bed.status === 'available' && (
                      <span className="absolute -top-3 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ₹{bed.rent_override}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        
        {selectedFloor?.rooms.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No rooms listed on this floor.
          </div>
        )}
      </div>

      {/* Floating Action Button for Checkout */}
      {selectedBed && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 md:sticky md:mt-8 md:rounded-xl md:border md:shadow-md">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Selected Bed</p>
              <p className="font-bold text-lg text-gray-900">
                {selectedFloor?.floor_name} • Bed {selectedBed.bed_label}
              </p>
              <p className="text-sm font-semibold text-primary">
                ₹{selectedBed.rent_override || selectedFloor?.rooms.find(r => r.id === selectedBed.room_id)?.base_rent}/mo
              </p>
            </div>
            <button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 px-6 rounded-full flex items-center shadow-lg transition-transform active:scale-95">
              Enquire Now <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
