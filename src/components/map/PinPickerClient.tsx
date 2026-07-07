'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin } from 'lucide-react'

// Fix for default marker icon in react-leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})
L.Marker.prototype.options.icon = DefaultIcon

interface PinPickerClientProps {
  initialLat?: number
  initialLng?: number
  onChange: (lat: number, lng: number) => void
}

function LocationMarker({ position, setPosition, onChange }: { position: L.LatLng | null, setPosition: any, onChange: any }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng)
      onChange(e.latlng.lat, e.latlng.lng)
    },
  })

  return position === null ? null : (
    <Marker position={position}></Marker>
  )
}

// Center map on initial load if provided
function MapCenterer({ lat, lng }: { lat?: number, lng?: number }) {
  const map = useMap()
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 13)
    }
  }, [lat, lng, map])
  return null
}

export default function PinPickerClient({ initialLat, initialLng, onChange }: PinPickerClientProps) {
  const [position, setPosition] = useState<L.LatLng | null>(
    initialLat && initialLng ? new L.LatLng(initialLat, initialLng) : null
  )

  // Default to Coimbatore if no initial coordinates
  const defaultCenter = [11.0168, 76.9558] as [number, number]

  return (
    <div className="w-full h-[300px] relative rounded-xl overflow-hidden border border-gray-200 z-0">
      <MapContainer
        center={initialLat && initialLng ? [initialLat, initialLng] : defaultCenter}
        zoom={12}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={setPosition} onChange={onChange} />
        <MapCenterer lat={initialLat} lng={initialLng} />
      </MapContainer>
      
      {!position && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 px-4 py-2 rounded-full shadow-lg text-sm font-semibold text-gray-700 flex items-center">
          <MapPin className="w-4 h-4 mr-2 text-primary" />
          Click on the map to drop a pin
        </div>
      )}
    </div>
  )
}
