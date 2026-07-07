'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet marker icons in Next.js
const customIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface LeafletPinPickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}

function LocationMarker({ latitude, longitude, onChange }: LeafletPinPickerProps) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });

  return latitude !== 0 ? (
    <Marker position={[latitude, longitude]} icon={customIcon} />
  ) : null;
}

export default function LeafletPinPicker({ latitude, longitude, onChange }: LeafletPinPickerProps) {
  // Coimbatore default center
  const defaultCenter: [number, number] = [11.0168, 76.9558];
  
  const center: [number, number] = latitude !== 0 && longitude !== 0 
    ? [latitude, longitude] 
    : defaultCenter;

  return (
    <div className="h-[300px] w-full rounded-lg overflow-hidden border border-hairline shadow-sm relative z-0">
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker latitude={latitude} longitude={longitude} onChange={onChange} />
      </MapContainer>
      
      {/* Overlay Instructions */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow border border-hairline text-xs font-medium text-ink-navy pointer-events-none whitespace-nowrap">
        Click anywhere on the map to set location
      </div>
    </div>
  );
}
