'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Database } from '@/types/database';
import { MapPin, Users, Heart, ChevronRight } from 'lucide-react';
import { formatRupees } from '@/lib/utils';
import { motion } from 'framer-motion';

type Property = Database['public']['Tables']['properties']['Row'];

interface PropertyCardProps {
  property: Property;
  distanceKm?: number | null;
  onFavoriteToggle?: (e: React.MouseEvent) => void;
  isFavorite?: boolean;
}

export function PropertyCard({ property, distanceKm, onFavoriteToggle, isFavorite = false }: PropertyCardProps) {
  const isGirls = property.gender_preference === 'female';
  const isBoys = property.gender_preference === 'male';
  
  const formattedType = property.property_type.replace(/_/g, ' ');

  // Mocking available seats for MVP until live count is aggregated
  // Use a stable pseudo-random value based on ID to prevent React hydration errors
  const seatsLeft = property.id 
    ? (property.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 5) + 1 
    : 3;

  return (
    <Link href={`/property/${property.id}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold rounded-lg h-full">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="bg-white rounded-lg shadow-ticket border border-hairline overflow-hidden flex flex-row group transition-all h-full"
      >
        {/* Main Left Section (Vertical: Image Top, Content Bottom) */}
        <div className="flex-1 flex flex-col relative min-w-0">
          
          {/* Favorite Button */}
          <button 
            onClick={(e) => {
              e.preventDefault();
              if (onFavoriteToggle) onFavoriteToggle(e);
            }}
            className="absolute top-3 right-3 p-2 bg-white/70 backdrop-blur-md rounded-full hover:bg-white transition-colors z-10 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold"
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-ink-navy'}`} />
          </button>

          {/* Image */}
          <div className="relative h-40 w-full bg-gray-100 flex-shrink-0 overflow-hidden">
            {property.photos && property.photos.length > 0 ? (
              <Image 
                src={property.photos[0]} 
                alt={property.title} 
                fill 
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-ink-30">
                No image
              </div>
            )}
            
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <span className="capitalize bg-ink-navy text-white text-xs font-bold px-2 py-1 rounded-sm shadow-sm tracking-wider">
                {formattedType}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1">
            <h3 className="font-display text-lg text-ink-navy line-clamp-1 mb-1" title={property.title}>
              {property.title}
            </h3>

            <div className="flex items-center text-ink-60 text-xs mb-3 font-sans">
              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
              <span className="line-clamp-1">{property.area || property.address}</span>
              {distanceKm !== undefined && distanceKm !== null && (
                <>
                  <span className="mx-1.5">•</span>
                  <span className="font-medium text-marigold bg-marigold/10 px-1.5 py-0.5 rounded flex-shrink-0">
                    {distanceKm < 1 ? `${Math.round(distanceKm * 1000)}m` : `${distanceKm.toFixed(1)} km`}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {(isGirls || isBoys) && (
                <span className={`inline-flex items-center text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider ${
                  isGirls ? 'bg-pink-50 text-pink-700' : 'bg-blue-50 text-blue-700'
                }`}>
                  <Users className="w-3 h-3 mr-1" />
                  {isGirls ? 'Girls' : 'Boys'}
                </span>
              )}
              {property.amenities && property.amenities.slice(0, 2).map((amenity) => (
                <span key={amenity} className="inline-block bg-paper text-ink-60 text-[10px] px-2 py-1 rounded capitalize font-bold uppercase tracking-wider">
                  {amenity.replace(/_/g, ' ')}
                </span>
              ))}
            </div>

            <div className="mt-auto">
              <span className="text-[10px] text-ink-60 block uppercase tracking-wider">Starts from</span>
              <span className="font-mono font-bold text-ink-navy text-lg">
                {formatRupees(property.monthly_rent_from)}
                <span className="text-xs text-ink-60 font-sans font-normal ml-1">/mo</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Stub Section (Boarding Pass) */}
        <div className="relative w-20 sm:w-24 bg-ink-navy flex flex-col items-center justify-center border-l border-dashed border-stub-line flex-shrink-0">
          
          {/* Fake punch-hole notches */}
          <div className="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-paper z-10" />
          <div className="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-paper z-10" />

          <div className="text-center p-2 flex flex-col items-center">
            <span className="font-mono text-3xl sm:text-4xl font-bold text-white leading-none">
              {seatsLeft}
            </span>
            <span className="text-[9px] sm:text-[10px] text-white/80 font-display uppercase tracking-widest mt-1 text-center leading-tight">
              Seats<br/>Left
            </span>
            <div className="mt-4 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-marigold transition-colors">
              <ChevronRight className="w-4 h-4 text-white ml-0.5" />
            </div>
          </div>
        </div>

      </motion.div>
    </Link>
  );
}
