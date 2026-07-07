import React from 'react';
import { Database } from '@/types/database';
import { Filter, X, Building, Users, IndianRupee, MapPin } from 'lucide-react';

type Landmark = Database['public']['Tables']['landmarks']['Row'];

export interface FilterState {
  minRent: number | '';
  maxRent: number | '';
  genderPreference: 'male' | 'female' | 'any';
  propertyTypes: string[];
  sharingTypes: string[];
  amenities: string[];
  landmarkId: string | '';
}

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  landmarks?: Landmark[];
  isOpen: boolean;
  onClose: () => void;
}

const PROPERTY_TYPES = [
  { id: 'boys_pg', label: 'Boys PG' },
  { id: 'girls_pg', label: 'Girls PG' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'apartment', label: 'Apartment' },
  { id: 'bachelor_rental', label: 'Bachelor Rental' },
  { id: 'family_rental', label: 'Family Rental' },
  { id: 'shared_room', label: 'Shared Room' },
  { id: 'independent_room', label: 'Independent Room' },
  { id: 'co_living', label: 'Co-Living' }
];

const SHARING_TYPES = [
  { id: 'single', label: 'Single' },
  { id: 'double', label: 'Double (2)' },
  { id: 'triple', label: 'Triple (3)' },
  { id: 'four', label: 'Four (4+)' }
];

const AMENITIES = [
  { id: 'ac', label: 'AC' },
  { id: 'non_ac', label: 'Non-AC' },
  { id: 'food', label: 'Food Included' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'attached_bathroom', label: 'Attached Bathroom' },
  { id: 'washing_machine', label: 'Washing Machine' },
  { id: 'power_backup', label: 'Power Backup' },
  { id: 'parking', label: 'Parking' },
  { id: 'cctv', label: 'CCTV' }
];

export function FilterSidebar({ filters, onChange, landmarks = [], isOpen, onClose }: FilterSidebarProps) {

  const handleCheckboxChange = (
    category: 'propertyTypes' | 'sharingTypes' | 'amenities', 
    id: string, 
    checked: boolean
  ) => {
    const currentList = filters[category];
    if (checked) {
      onChange({ ...filters, [category]: [...currentList, id] });
    } else {
      onChange({ ...filters, [category]: currentList.filter((item) => item !== id) });
    }
  };

  const clearFilters = () => {
    onChange({
      minRent: '',
      maxRent: '',
      genderPreference: 'any',
      propertyTypes: [],
      sharingTypes: [],
      amenities: [],
      landmarkId: ''
    });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden backdrop-blur-sm transition-opacity" 
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:shadow-none lg:w-64 lg:border-r lg:border-gray-200 overflow-y-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-5 flex flex-col gap-6 h-full">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2 text-gray-900">
              <Filter className="w-5 h-5" />
              Filters
            </h2>
            <button onClick={onClose} className="lg:hidden p-1 text-gray-500 hover:bg-gray-100 rounded-md">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Refine your search</span>
            <button onClick={clearFilters} className="text-sm text-primary-600 font-medium hover:underline">
              Clear All
            </button>
          </div>

          {/* Budget */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-gray-500" />
              Budget (₹/mo)
            </h3>
            <div className="flex items-center gap-3">
              <input 
                type="number" 
                placeholder="Min" 
                value={filters.minRent}
                onChange={(e) => onChange({ ...filters, minRent: e.target.value ? Number(e.target.value) : '' })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary-500 focus:bg-white text-sm transition-colors"
              />
              <span className="text-gray-400">-</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={filters.maxRent}
                onChange={(e) => onChange({ ...filters, maxRent: e.target.value ? Number(e.target.value) : '' })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary-500 focus:bg-white text-sm transition-colors"
              />
            </div>
          </div>

          {/* Gender */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-500" />
              Gender Preference
            </h3>
            <div className="flex gap-2">
              {['any', 'male', 'female'].map((g) => (
                <button
                  key={g}
                  onClick={() => onChange({ ...filters, genderPreference: g as any })}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-sm font-medium capitalize border transition-all ${
                    filters.genderPreference === g 
                      ? 'bg-primary-50 border-primary-500 text-primary-700' 
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Landmarks (Static) */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500" />
              Near Landmark
            </h3>
            <select 
              value={filters.landmarkId}
              onChange={(e) => onChange({ ...filters, landmarkId: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary-500 focus:bg-white text-sm text-gray-700"
            >
              <option value="">Anywhere</option>
              {landmarks.map(lm => (
                <option key={lm.id} value={lm.id}>
                  {lm.name} ({lm.type})
                </option>
              ))}
            </select>
          </div>

          {/* Property Types */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Building className="w-4 h-4 text-gray-500" />
              Property Type
            </h3>
            <div className="flex flex-col gap-2.5">
              {PROPERTY_TYPES.map(type => (
                <label key={type.id} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5">
                    <input 
                      type="checkbox" 
                      checked={filters.propertyTypes.includes(type.id)}
                      onChange={(e) => handleCheckboxChange('propertyTypes', type.id, e.target.checked)}
                      className="appearance-none w-5 h-5 border border-gray-300 rounded peer checked:bg-primary-600 checked:border-primary-600 transition-colors"
                    />
                    <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sharing Types */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-gray-900 mb-3">Sharing Setup</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {SHARING_TYPES.map(type => (
                <label key={type.id} className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-4 h-4">
                    <input 
                      type="checkbox" 
                      checked={filters.sharingTypes.includes(type.id)}
                      onChange={(e) => handleCheckboxChange('sharingTypes', type.id, e.target.checked)}
                      className="appearance-none w-4 h-4 border border-gray-300 rounded peer checked:bg-primary-600 checked:border-primary-600 transition-colors"
                    />
                    <svg className="absolute w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="border-t border-gray-100 pt-5 pb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Amenities</h3>
            <div className="flex flex-col gap-2.5">
              {AMENITIES.map(amenity => (
                <label key={amenity.id} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5">
                    <input 
                      type="checkbox" 
                      checked={filters.amenities.includes(amenity.id)}
                      onChange={(e) => handleCheckboxChange('amenities', amenity.id, e.target.checked)}
                      className="appearance-none w-5 h-5 border border-gray-300 rounded peer checked:bg-primary-600 checked:border-primary-600 transition-colors"
                    />
                    <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">{amenity.label}</span>
                </label>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
}
