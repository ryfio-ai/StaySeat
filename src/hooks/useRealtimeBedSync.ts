'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { useToast } from '@/components/ui/ToastProvider'
import { Bed } from '@/types/bed-builder'

export function useRealtimeBedSync(propertyId: string) {
  const { updateBed, floors } = useBedBuilderStore()
  const { toast } = useToast()

  useEffect(() => {
    // Collect all room IDs currently mapped in the store for this property
    const roomIds = floors.flatMap(f => f.rooms.map(r => r.id))
    if (roomIds.length === 0) return

    const channel = supabase
      .channel(`property-${propertyId}-beds`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'beds',
          filter: `room_id=in.(${roomIds.join(',')})`
        },
        (payload) => {
          const updatedBed = payload.new as any

          // We only dispatch update if we know about this bed visually
          const isBedInStore = floors.some(f => f.beds.some(b => b.id === updatedBed.id))
          
          if (isBedInStore) {
            updateBed(updatedBed.id, {
              status: updatedBed.status,
              // map other fields if necessary
            })

            // Visual feedback
            if (updatedBed.status === 'occupied') {
              toast('Bed Booked!', `Someone just booked Bed ${updatedBed.bed_label || updatedBed.id}.`, 'warning')
            } else if (updatedBed.status === 'reserved') {
              toast('Bed Reserved', `Bed ${updatedBed.bed_label || updatedBed.id} is currently being checked out.`, 'info')
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [propertyId, floors, updateBed, toast])
}
