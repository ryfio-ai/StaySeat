'use client'

import { useState } from 'react'
import { BedMap, MOCK_BED_MAP, MOCK_BED_MAP_GIRLS_HOSTEL, Bed, Floor } from '@/components/bed-map'
import { useBedMap } from '@/lib/hooks/useBedMap'

// Sample property IDs from seed.sql (available after database deployment)
const SAMPLE_PROPERTY_IDS = {
  'boys-pg': '650e8400-e29b-41d4-a716-446655440001',
  'girls-hostel': '650e8400-e29b-41d4-a716-446655440002',
}

export default function BedMapPreviewPage() {
  const [selectedProperty, setSelectedProperty] = useState<'boys-pg' | 'girls-hostel'>(
    'boys-pg'
  )
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null)
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null)
  const [useRealData, setUseRealData] = useState(false)

  // Fetch real data from Supabase
  const propertyId = SAMPLE_PROPERTY_IDS[selectedProperty]
  const { data: realBedMap, isLoading, error } = useBedMap(propertyId, useRealData)

  // Use real data if available, otherwise fall back to mock data
  const bedMapData = useRealData && realBedMap 
    ? realBedMap
    : selectedProperty === 'boys-pg' 
      ? MOCK_BED_MAP 
      : MOCK_BED_MAP_GIRLS_HOSTEL

  const handleBedSelect = (bed: Bed, floor: Floor) => {
    setSelectedBed(bed)
    setSelectedFloor(floor)
    console.log('Selected bed:', bed)
    console.log('On floor:', floor)
  }

  const handleEnquire = (bedId: string, channel: 'whatsapp' | 'call') => {
    console.log(`Enquire about bed ${bedId} via ${channel}`)
    alert(`Enquire via ${channel} for bed ${bedId}`)
  }

  const handleHold = (bedId: string) => {
    console.log(`Hold bed ${bedId}`)
    alert(`Request to hold bed ${bedId} sent!`)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            🛏️ Bed Map Component Preview
          </h1>
          <p className="mt-2 text-gray-600">
            Visual bed selection like BookMyShow movie tickets
          </p>
        </div>

        {/* Property Selector */}
        <div className="mb-8 flex flex-wrap gap-4">
          <div className="flex gap-4">
            <button
              onClick={() => setSelectedProperty('boys-pg')}
              className={`rounded-lg px-6 py-3 font-medium transition-all ${
                selectedProperty === 'boys-pg'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              Boys PG (Saravanampatti)
            </button>
            <button
              onClick={() => setSelectedProperty('girls-hostel')}
              className={`rounded-lg px-6 py-3 font-medium transition-all ${
                selectedProperty === 'girls-hostel'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              Girls Hostel (RS Puram)
            </button>
          </div>

          {/* Data Source Toggle */}
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useRealData}
                onChange={(e) => setUseRealData(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-700">
                {useRealData ? '🗄️ Real Data' : '📋 Mock Data'}
              </span>
            </label>
            {useRealData && (
              <span className="text-xs text-gray-500">
                (Requires Supabase setup)
              </span>
            )}
          </div>
        </div>

        {/* Error/Loading State */}
        {useRealData && isLoading && (
          <div className="mb-8 rounded-lg border-2 border-blue-300 bg-blue-50 p-4">
            <p className="text-sm text-blue-900">⏳ Loading data from Supabase...</p>
          </div>
        )}

        {useRealData && error && (
          <div className="mb-8 rounded-lg border-2 border-red-300 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-900">❌ Error loading data</p>
            <p className="text-xs text-red-800 mt-1">{error.message}</p>
            <p className="text-xs text-red-800 mt-2">
              💡 Make sure to: 1) Deploy database in Supabase, 2) Run seed.sql to load sample properties
            </p>
          </div>
        )}

        {/* Main Content */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Bed Map */}
          <div className="lg:col-span-2">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <BedMap
                data={bedMapData}
                propertyTitle={
                  selectedProperty === 'boys-pg'
                    ? 'Cozy Boys PG near KCT'
                    : 'Girls Hostel with Food'
                }
                onBedSelect={handleBedSelect}
                onEnquire={handleEnquire}
                onHold={handleHold}
              />
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-4">
            {/* Stats Card */}
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-gray-900">Property Stats</h2>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Total Floors</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bedMapData.floors.length}
                  </p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-gray-600">Total Rooms</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bedMapData.floors.reduce((acc, f) => acc + f.rooms.length, 0)}
                  </p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-gray-600">Total Beds</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bedMapData.floors.reduce(
                      (acc, f) =>
                        acc +
                        f.rooms.reduce((racc, r) => racc + r.beds.length, 0),
                      0
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Selected Bed Info */}
            {selectedBed ? (
              <div className="rounded-lg bg-blue-50 p-6">
                <h3 className="mb-3 font-bold text-blue-900">Selected Bed</h3>
                <div className="space-y-2 text-sm text-blue-900">
                  <p>
                    <span className="font-medium">Floor:</span> {selectedFloor?.floor_name}
                  </p>
                  <p>
                    <span className="font-medium">Bed:</span> {selectedBed.bedLabel}
                  </p>
                  <p>
                    <span className="font-medium">Type:</span> {selectedBed.bedType}
                  </p>
                  <p>
                    <span className="font-medium">Status:</span>{' '}
                    <span
                      className="inline-block rounded px-2 py-1 font-medium"
                      style={{
                        backgroundColor:
                          selectedBed.status === 'available'
                            ? '#22c55e'
                            : selectedBed.status === 'occupied'
                              ? '#ef4444'
                              : '#eab308',
                        color: 'white',
                      }}
                    >
                      {selectedBed.status}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium">Rent:</span> ₹{selectedBed.rent}/mo
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-lg bg-gray-100 p-6 text-center text-gray-600">
                <p>👆 Click on a bed to see details</p>
              </div>
            )}

            {/* Features List */}
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <h3 className="mb-3 font-bold text-gray-900">Features</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✅ Color-coded beds (green/red/yellow/gray)</li>
                <li>✅ Floor tab switching</li>
                <li>✅ Room grouping</li>
                <li>✅ Slide-up detail panel</li>
                <li>✅ Framer Motion animations</li>
                <li>✅ Mobile responsive</li>
                <li>✅ Keyboard accessible</li>
                <li>✅ ARIA labels</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Technical Info */}
        <div className="mt-12 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            📚 Technical Details
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 className="font-semibold text-gray-900">Components</h3>
              <ul className="mt-2 space-y-1 text-sm text-gray-700">
                <li>• BedMap (main)</li>
                <li>• BedMapLegend</li>
                <li>• FloorTabs</li>
                <li>• RoomBlock</li>
                <li>• BedTile</li>
                <li>• BedDetailSheet</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Technologies</h3>
              <ul className="mt-2 space-y-1 text-sm text-gray-700">
                <li>• React Hooks</li>
                <li>• Framer Motion</li>
                <li>• Tailwind CSS</li>
                <li>• TypeScript</li>
                <li>• Lucide Icons</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Accessibility</h3>
              <ul className="mt-2 space-y-1 text-sm text-gray-700">
                <li>• Keyboard navigation</li>
                <li>• ARIA labels</li>
                <li>• Focus management</li>
                <li>• Screen reader support</li>
                <li>• Touch-friendly</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Integration Note */}
        <div className="mt-12 rounded-lg border-2 border-yellow-300 bg-yellow-50 p-6">
          <h3 className="font-bold text-yellow-900">🚀 Phase 3: Database Integration (IN PROGRESS)</h3>
          <ul className="mt-2 space-y-2 text-sm text-yellow-800">
            <li>
              ✅ <strong>Phase 2:</strong> Bed Map component with mock data
            </li>
            <li>
              🔄 <strong>Phase 3 (NOW):</strong> Connect to Supabase database
              <ul className="ml-4 mt-1 space-y-1">
                <li>✅ API route created: <code className="bg-yellow-100 px-2 py-1 rounded text-xs">/api/properties/[id]/beds</code></li>
                <li>✅ useBedMap hook created</li>
                <li>📋 Next: Deploy database schema to Supabase</li>
                <li>📋 Then: Run seed.sql to load sample data</li>
                <li>📋 Finally: Toggle &quot;Real Data&quot; to test</li>
              </ul>
            </li>
            <li>
              ⏳ <strong>Phase 4:</strong> Search and filter features
            </li>
            <li>
              ⏳ <strong>Phase 5:</strong> Add Supabase Realtime for live updates
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
