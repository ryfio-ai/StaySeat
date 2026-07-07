export const dynamic = 'force-dynamic'\nimport { createServerSupabase } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { BedMapData } from '@/components/bed-map/types';

/**
 * GET /api/properties/[id]/beds
 * 
 * Fetches the complete bed map hierarchy for a property
 * (floors → rooms → beds with all metadata)
 * 
 * Query params:
 * - includeOccupied: boolean (default: true) - include occupied beds
 * 
 * Returns: BedMapData structure matching the bed map component
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const includeOccupied = searchParams.get('includeOccupied') !== 'false';
    const propertyId = params.id;

    const supabase = createServerSupabase();

    // Fetch property with all relationships in one optimized query
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select(
        `
        id,
        title,
        owner_id,
        floors:floors(
          id,
          floor_name,
          floor_order,
          rooms:rooms(
            id,
            room_number,
            sharing_type,
            ac_type,
            attached_bathroom,
            base_rent,
            beds:beds(
              id,
              bed_label,
              bed_type,
              status,
              rent_override,
              updated_at
            )
          )
        )
      `
      )
      .eq('id', propertyId)
      .eq('status', 'approved')
      .single();

    if (propertyError || !property) {
      return NextResponse.json(
        { error: 'Property not found or not approved' },
        { status: 404 }
      );
    }

    // Transform floors to include proper ordering and room data
    const typedProperty: any = property
    const floors = (typedProperty.floors || [])
      .sort((a: any, b: any) => a.floor_order - b.floor_order)
      .map((floor: any) => ({
        id: floor.id,
        floor_name: floor.floor_name,
        floor_order: floor.floor_order,
        rooms: (floor.rooms || [])
          .map((room: any) => {
            // Filter beds based on query params
            let beds = room.beds || [];
            if (!includeOccupied) {
              beds = beds.filter((bed: any) => bed.status === 'available');
            }

            // Sort beds by label (A, B, C, etc.)
            beds = beds.sort((a: any, b: any) =>
              a.bed_label.localeCompare(b.bed_label)
            );

            return {
              id: room.id,
              roomNumber: room.room_number,
              sharing: room.sharing_type,
              ac: room.ac_type === 'ac',
              attached_bathroom: room.attached_bathroom,
              base_rent: room.base_rent,
              beds: beds.map((bed: any) => ({
                id: bed.id,
                bedLabel: bed.bed_label,
                bedType: bed.bed_type,
                status: bed.status,
                rent: bed.rent_override || room.base_rent,
                updatedAt: bed.updated_at,
              })),
            };
          })
          .filter((room: any) => room.beds.length > 0), // Only include rooms with beds
      }))
      .filter((floor: any) => floor.rooms.length > 0); // Only include floors with rooms

    // Build response matching BedMapData interface
    const bedMapData: BedMapData = {
      propertyId: typedProperty.id,
      floors,
    };

    return NextResponse.json(bedMapData, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error('Error fetching bed map:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bed map data' },
      { status: 500 }
    );
  }
}
