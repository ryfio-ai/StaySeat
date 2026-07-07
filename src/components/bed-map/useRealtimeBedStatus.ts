/**
 * useRealtimeBedStatus - Hook for live bed status updates
 * Uses Supabase Realtime subscriptions to push updates to all connected clients
 *
 * Will be fully implemented in Phase 5 when connecting to Supabase Realtime
 * For now, this is a placeholder that returns the bed data as-is
 */

import { useEffect, useState, useCallback } from 'react'
import { Bed } from './types'

interface UseRealtimeBedStatusOptions {
  propertyId: string
  onBedUpdate?: (bed: Bed, floorId: string) => void
}

/**
 * Subscribe to real-time bed status updates for a property
 * Listens for changes to bed status across all floors/rooms/beds
 *
 * Phase 5 Implementation:
 * - Subscribe to supabase.channel(`property:${propertyId}:beds`)
 * - Listen for postgres_changes on beds table
 * - Update local state on changes
 * - Show visual indicators for updated beds
 */
export function useRealtimeBedStatus(_options: UseRealtimeBedStatusOptions) {
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // Subscribe to realtime updates
  const subscribe = useCallback(async () => {
    try {
      // Phase 5: Connect to Supabase Realtime
      // const { supabase } = await import('@/lib/supabase/provider')
      //
      // const channel = supabase
      //   .channel(`property:${propertyId}:beds`)
      //   .on(
      //     'postgres_changes',
      //     {
      //       event: 'UPDATE',
      //       schema: 'public',
      //       table: 'beds',
      //       filter: `property_id=eq.${propertyId}`,
      //     },
      //     (payload) => {
      //       const updatedBed = payload.new as Bed
      //       // Find which floor this bed is on and call onBedUpdate
      //       onBedUpdate?.(updatedBed, payload.new.floor_id)
      //     }
      //   )
      //   .subscribe()

      setIsSubscribed(true)
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      setError(error)
      console.error('Failed to subscribe to bed updates:', error)
    }
  }, [])

  // Unsubscribe on cleanup
  const unsubscribe = useCallback(async () => {
    try {
      // Phase 5: Unsubscribe from Supabase Realtime
      // const { supabase } = await import('@/lib/supabase/provider')
      // await supabase.channel(`property:${propertyId}:beds`).unsubscribe()

      setIsSubscribed(false)
    } catch (err) {
      console.error('Failed to unsubscribe from bed updates:', err)
    }
  }, [])

  // Auto-subscribe on mount
  useEffect(() => {
    subscribe()
    return () => {
      unsubscribe()
    }
  }, [subscribe, unsubscribe])

  return {
    isSubscribed,
    error,
    subscribe,
    unsubscribe,
  }
}

export default useRealtimeBedStatus
