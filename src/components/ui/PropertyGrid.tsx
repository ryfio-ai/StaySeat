'use client';

import React from 'react';
import { Database } from '@/types/database';
import { PropertyCard } from './PropertyCard';
import { MapPinOff } from 'lucide-react';
import { motion } from 'framer-motion';

type Property = Database['public']['Tables']['properties']['Row'];

interface PropertyGridProps {
  properties: Property[];
  distances?: Record<string, number>; // propertyId -> distance in km
  isLoading?: boolean;
  emptyMessage?: string;
  onFavoriteToggle?: (propertyId: string) => void;
  favorites?: Set<string>;
}

export function PropertyGrid({ 
  properties, 
  distances = {}, 
  isLoading = false,
  emptyMessage = "No properties found matching your criteria. Try adjusting your filters.",
  onFavoriteToggle,
  favorites = new Set()
}: PropertyGridProps) {
  
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[340px] animate-pulse">
            <div className="h-48 bg-gray-200 w-full" />
            <div className="p-4 flex flex-col gap-3">
              <div className="h-5 bg-gray-200 w-3/4 rounded" />
              <div className="h-4 bg-gray-200 w-1/2 rounded" />
              <div className="flex gap-2 mt-2">
                <div className="h-6 bg-gray-200 w-16 rounded" />
                <div className="h-6 bg-gray-200 w-16 rounded" />
              </div>
              <div className="mt-auto pt-3 border-t border-gray-100 flex justify-between items-center">
                <div className="h-6 bg-gray-200 w-24 rounded" />
                <div className="h-9 bg-gray-200 w-24 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-16 px-4 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200"
      >
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <MapPinOff className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
        <p className="text-gray-500 max-w-md">
          {emptyMessage}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard 
          key={property.id} 
          property={property} 
          distanceKm={distances[property.id]}
          isFavorite={favorites.has(property.id)}
          onFavoriteToggle={() => onFavoriteToggle?.(property.id)}
        />
      ))}
    </div>
  );
}
