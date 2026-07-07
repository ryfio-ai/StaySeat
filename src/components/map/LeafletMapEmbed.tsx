'use client'

import dynamic from 'next/dynamic'

// Dynamically import the map component with ssr disabled
// Leaflet uses 'window' which is not available during Server Side Rendering
const MapClient = dynamic(() => import('./MapClient'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center text-gray-400">
      Loading map...
    </div>
  )
})

interface LeafletMapEmbedProps {
  latitude: number
  longitude: number
  title?: string
}

export default function LeafletMapEmbed(props: LeafletMapEmbedProps) {
  return <MapClient {...props} />
}
