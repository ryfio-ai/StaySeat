'use client'

import dynamic from 'next/dynamic'

const PinPickerClient = dynamic(() => import('./PinPickerClient'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] rounded-xl bg-gray-100 animate-pulse flex items-center justify-center text-gray-400 border border-gray-200">
      Loading map...
    </div>
  )
})

interface LeafletPinPickerProps {
  initialLat?: number
  initialLng?: number
  onChange: (lat: number, lng: number) => void
}

export default function LeafletPinPicker(props: LeafletPinPickerProps) {
  return <PinPickerClient {...props} />
}
