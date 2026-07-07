/**
 * Mock data for Bed Map component development and testing
 * Matches the sample data structure from Supabase
 */

import { BedMapData } from './types'

export const MOCK_BED_MAP: BedMapData = {
  propertyId: '650e8400-e29b-41d4-a716-446655440001',
  floors: [
    {
      id: '750e8400-e29b-41d4-a716-446655440001',
      floor_name: 'Ground Floor',
      floor_order: 0,
      rooms: [
        {
          id: '850e8400-e29b-41d4-a716-446655440001',
          roomNumber: '101',
          sharing: 'double',
          ac: 'ac',
          attached_bathroom: true,
          base_rent: 6500,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440001',
              bedLabel: 'A',
              bedType: 'single',
              status: 'available',
              rent: 6500,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440002',
              bedLabel: 'B',
              bedType: 'single',
              status: 'occupied',
              rent: 6500,
              updatedAt: new Date(Date.now() - 2 * 60000).toISOString(), // 2 mins ago
            },
          ],
        },
        {
          id: '850e8400-e29b-41d4-a716-446655440002',
          roomNumber: '102',
          sharing: 'double',
          ac: 'ac',
          attached_bathroom: true,
          base_rent: 6500,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440003',
              bedLabel: 'A',
              bedType: 'single',
              status: 'available',
              rent: 6500,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440004',
              bedLabel: 'B',
              bedType: 'single',
              status: 'reserved',
              rent: 6500,
              updatedAt: new Date(Date.now() - 5 * 60000).toISOString(),
            },
          ],
        },
      ],
    },
    {
      id: '750e8400-e29b-41d4-a716-446655440002',
      floor_name: '1st Floor',
      floor_order: 1,
      rooms: [
        {
          id: '850e8400-e29b-41d4-a716-446655440003',
          roomNumber: '201',
          sharing: 'triple',
          ac: 'ac',
          attached_bathroom: false,
          base_rent: 6000,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440005',
              bedLabel: 'A',
              bedType: 'single',
              status: 'available',
              rent: 6000,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440006',
              bedLabel: 'B',
              bedType: 'single',
              status: 'available',
              rent: 6000,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440007',
              bedLabel: 'C',
              bedType: 'single',
              status: 'occupied',
              rent: 6000,
              updatedAt: new Date(Date.now() - 1 * 60000).toISOString(),
            },
          ],
        },
        {
          id: '850e8400-e29b-41d4-a716-446655440004',
          roomNumber: '202',
          sharing: 'double',
          ac: 'non_ac',
          attached_bathroom: true,
          base_rent: 5500,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440008',
              bedLabel: 'A (Top)',
              bedType: 'bunk_top',
              status: 'available',
              rent: 5500,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440009',
              bedLabel: 'B (Bottom)',
              bedType: 'bunk_bottom',
              status: 'available',
              rent: 5500,
              updatedAt: new Date().toISOString(),
            },
          ],
        },
      ],
    },
    {
      id: '750e8400-e29b-41d4-a716-446655440003',
      floor_name: '2nd Floor',
      floor_order: 2,
      rooms: [
        {
          id: '850e8400-e29b-41d4-a716-446655440005',
          roomNumber: '301',
          sharing: 'single',
          ac: 'ac',
          attached_bathroom: true,
          base_rent: 8000,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440010',
              bedLabel: 'A',
              bedType: 'single',
              status: 'occupied',
              rent: 8000,
              updatedAt: new Date(Date.now() - 3 * 3600000).toISOString(), // 3 hours ago
            },
          ],
        },
      ],
    },
  ],
}

/**
 * Second property for testing multi-property scenarios
 */
export const MOCK_BED_MAP_GIRLS_HOSTEL: BedMapData = {
  propertyId: '650e8400-e29b-41d4-a716-446655440002',
  floors: [
    {
      id: '750e8400-e29b-41d4-a716-446655440004',
      floor_name: 'Ground Floor',
      floor_order: 0,
      rooms: [
        {
          id: '850e8400-e29b-41d4-a716-446655440006',
          roomNumber: '101',
          sharing: 'double',
          ac: 'ac',
          attached_bathroom: true,
          base_rent: 7000,
          beds: [
            {
              id: '950e8400-e29b-41d4-a716-446655440011',
              bedLabel: 'A',
              bedType: 'single',
              status: 'available',
              rent: 7000,
              updatedAt: new Date().toISOString(),
            },
            {
              id: '950e8400-e29b-41d4-a716-446655440012',
              bedLabel: 'B',
              bedType: 'single',
              status: 'available',
              rent: 7000,
              updatedAt: new Date().toISOString(),
            },
          ],
        },
      ],
    },
  ],
}
