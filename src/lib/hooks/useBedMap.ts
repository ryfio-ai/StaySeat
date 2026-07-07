import { useQuery } from '@tanstack/react-query'
import { BedMapData } from '@/components/bed-map/types'

/**
 * Hook to fetch bed map data from Supabase for a property
 * 
 * @param propertyId - UUID of the property
 * @param enabled - Whether to fetch (default: true)
 * @returns Query result with bed map data
 */
export function useBedMap(propertyId: string | undefined, enabled = true) {
  return useQuery<BedMapData, Error>({
    queryKey: ['bedMap', propertyId],
    queryFn: async () => {
      if (!propertyId) throw new Error('Property ID is required')

      const response = await fetch(`/api/properties/${propertyId}/beds`)
      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? 'Property not found or not yet approved'
            : 'Failed to fetch bed map data'
        )
      }

      return response.json()
    },
    enabled: enabled && !!propertyId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
  })
}
