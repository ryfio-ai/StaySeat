'use client'

import { useEffect, useState } from 'react'
import { useHistoryStore } from '@/lib/store'
import { supabase } from '@/lib/supabase/client'
import { PropertyGrid } from '@/components/ui/PropertyGrid'
import { Database } from '@/types/database'

type Property = Database['public']['Tables']['properties']['Row']

export default function HistoryClient() {
  const { recentlyViewed, clearHistory } = useHistoryStore()
  const [properties, setProperties] = useState<Property[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      if (recentlyViewed.length === 0) {
        setProperties([])
        setIsLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .in('id', recentlyViewed)

        if (error) throw error

        // Sort data to match recentlyViewed order
        const sortedData = [...(data || [])].sort(
          (a, b) => recentlyViewed.indexOf(a.id) - recentlyViewed.indexOf(b.id)
        )

        setProperties(sortedData)
      } catch (err) {
        console.error('Failed to fetch history properties:', err)
      } finally {
        setIsLoading(false)
      }
    }

    // Hydration fix for zustand persist: only fetch after initial mount
    fetchHistory()
  }, [recentlyViewed])

  return (
    <div>
      {properties.length > 0 && (
        <div className="flex justify-end mb-4">
          <button 
            onClick={clearHistory}
            className="text-sm font-bold text-ink-60 hover:text-red-600 uppercase tracking-wider"
          >
            Clear History
          </button>
        </div>
      )}
      
      <PropertyGrid 
        properties={properties} 
        isLoading={isLoading}
        emptyMessage="You haven't viewed any properties recently."
      />
    </div>
  )
}
