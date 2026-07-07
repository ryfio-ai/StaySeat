'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Filter } from 'lucide-react';
import { GlobalSearchBar } from '@/components/search/GlobalSearchBar';
import { FilterSidebar, FilterState } from '@/components/search/FilterSidebar';
import { PropertyGrid } from '@/components/ui/PropertyGrid';
import { searchProperties, getLandmarks } from '@/lib/queries';
import { haversineDistanceKm } from '@/lib/utils';
import { ParsedQuery } from '@/lib/search/parseSearchQuery';


export default function SearchPage() {
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    minRent: '',
    maxRent: '',
    genderPreference: 'any',
    propertyTypes: [],
    sharingTypes: [],
    amenities: [],
    landmarkId: ''
  });

  const { data: landmarks } = useQuery({
    queryKey: ['landmarks'],
    queryFn: getLandmarks,
    staleTime: 1000 * 60 * 60 * 24,
  });

  // Query Supabase for properties based on the current filters
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['properties', filters],
    queryFn: () => searchProperties({
      minRent: filters.minRent ? Number(filters.minRent) : undefined,
      maxRent: filters.maxRent ? Number(filters.maxRent) : undefined,
      genderPreference: filters.genderPreference !== 'any' ? filters.genderPreference : undefined,
      propertyTypes: filters.propertyTypes,
      amenities: filters.amenities,
    }),
  });

  // Calculate distances for the grid if a landmark is selected
  const distances = useMemo(() => {
    if (!searchResults?.data || !filters.landmarkId || !landmarks) return {};
    
    const selectedLandmark = landmarks.find(l => l.id === filters.landmarkId);
    if (!selectedLandmark) return {};

    const dists: Record<string, number> = {};
    searchResults.data.forEach(property => {
      if (property.latitude && property.longitude) {
        dists[property.id] = haversineDistanceKm(
          selectedLandmark.latitude,
          selectedLandmark.longitude,
          property.latitude,
          property.longitude
        );
      }
    });
    return dists;
  }, [searchResults?.data, filters.landmarkId, landmarks]);

  // Handle updates from the global search bar
  const handleSearch = (parsed: ParsedQuery) => {
    const newFilters = { ...filters };
    
    if (parsed.budget) newFilters.maxRent = parsed.budget;
    if (parsed.gender) newFilters.genderPreference = parsed.gender;
    if (parsed.propertyTypes.length > 0) {
      // For now, just add the new types if not present
      const combined = new Set([...newFilters.propertyTypes, ...parsed.propertyTypes]);
      newFilters.propertyTypes = Array.from(combined);
    }
    if (parsed.amenities.length > 0) {
      const combined = new Set([...newFilters.amenities, ...parsed.amenities]);
      newFilters.amenities = Array.from(combined);
    }
    if (parsed.landmark) {
      newFilters.landmarkId = parsed.landmark.id;
    }

    setFilters(newFilters);
  };

  // Sort properties by distance if a landmark is selected
  const sortedProperties = useMemo(() => {
    if (!searchResults?.data) return [];
    const props = [...searchResults.data];
    
    if (filters.landmarkId && Object.keys(distances).length > 0) {
      props.sort((a, b) => {
        const distA = distances[a.id] ?? 9999;
        const distB = distances[b.id] ?? 9999;
        return distA - distB;
      });
    }
    return props;
  }, [searchResults?.data, distances, filters.landmarkId]);

  return (
    <div className="min-h-screen bg-paper flex flex-col pt-20 font-sans text-ink-navy">
      
      {/* Top Search Header */}
      <div className="bg-white border-b border-hairline sticky top-16 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <GlobalSearchBar onSearch={handleSearch} />
            </div>
            {/* Mobile Filter Toggle */}
            <button 
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border border-hairline rounded-full font-medium text-ink-navy shadow-ticket"
            >
              <Filter className="w-4 h-4" />
              <span>Filter</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex w-full gap-8">
        {/* Filter Sidebar */}
        <FilterSidebar 
          filters={filters}
          onChange={setFilters}
          landmarks={landmarks}
          isOpen={isMobileFilterOpen}
          onClose={() => setIsMobileFilterOpen(false)}
        />

        {/* Results Grid */}
        <div className="flex-1 min-w-0">
          <div className="mb-6 flex justify-between items-end border-b border-dashed border-stub-line pb-4">
            <div>
              <h1 className="text-3xl font-display text-ink-navy">
                Properties {filters.landmarkId && landmarks?.find(l => l.id === filters.landmarkId) ? `near ${landmarks.find(l => l.id === filters.landmarkId)?.name}` : 'Available'}
              </h1>
              <p className="text-ink-60 mt-1 font-mono text-sm">
                {isLoading ? 'Searching...' : `Found ${searchResults?.count || 0} results`}
              </p>
            </div>
            
            {/* Desktop Sort (Stub) */}
            <div className="hidden sm:block">
              <select className="bg-white border border-hairline rounded-lg px-3 py-2 text-sm text-ink-navy outline-none focus:ring-2 focus:ring-marigold shadow-sm">
                <option>Recommended</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Nearest First</option>
              </select>
            </div>
          </div>

          <PropertyGrid 
            properties={sortedProperties} 
            distances={distances}
            isLoading={isLoading} 
            emptyMessage="No beds match this search yet — try widening your budget or dropping a filter."
          />
        </div>
      </div>
    </div>
  );
}
