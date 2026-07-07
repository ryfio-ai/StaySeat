/**
 * Zustand store for client-side state management
 * Handles auth state, UI state, search filters, and temporary state
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  isLoading: true,
  setIsLoading: (isLoading) => set({ isLoading }),
}))

interface SearchFilters {
  area?: string
  maxRent?: number
  minRent?: number
  genderPreference?: 'male' | 'female' | 'any'
  propertyType?: string
  sharing?: string
  amenities?: string[]
}

interface SearchState {
  filters: SearchFilters
  setFilters: (filters: SearchFilters) => void
  resetFilters: () => void
}

const defaultFilters: SearchFilters = {}

export const useSearchStore = create<SearchState>((set) => ({
  filters: defaultFilters,
  setFilters: (filters) => set({ filters }),
  resetFilters: () => set({ filters: defaultFilters }),
}))

interface UIState {
  showMobileMenu: boolean
  setShowMobileMenu: (show: boolean) => void
  selectedBedMapFloor: string | null
  setSelectedBedMapFloor: (floorId: string | null) => void
}

export const useUIStore = create<UIState>((set) => ({
  showMobileMenu: false,
  setShowMobileMenu: (show) => set({ showMobileMenu: show }),
  selectedBedMapFloor: null,
  setSelectedBedMapFloor: (floorId) => set({ selectedBedMapFloor: floorId }),
}))

interface HistoryState {
  recentlyViewed: string[]
  addRecentlyViewed: (propertyId: string) => void
  clearHistory: () => void
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      recentlyViewed: [],
      addRecentlyViewed: (propertyId) => set((state) => {
        const filtered = state.recentlyViewed.filter(id => id !== propertyId)
        return { recentlyViewed: [propertyId, ...filtered].slice(0, 20) }
      }),
      clearHistory: () => set({ recentlyViewed: [] }),
    }),
    {
      name: 'stayseat-history',
    }
  )
)
