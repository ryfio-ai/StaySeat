import { supabase } from '../supabase/client';
import { Database } from '@/types/database';
import { FloorInput } from '@/components/owner/RoomBedBuilder';

export type PropertyInsert = Database['public']['Tables']['properties']['Insert'];

export async function uploadPropertyPhoto(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
  const filePath = `properties/${fileName}`;

  const { error } = await supabase.storage
    .from('property-photos')
    .upload(filePath, file);

  if (error) {
    throw error;
  }

  const { data: { publicUrl } } = supabase.storage
    .from('property-photos')
    .getPublicUrl(filePath);

  return publicUrl;
}

export async function insertFullProperty(propertyData: PropertyInsert, floors: FloorInput[]) {
  
  // 1. Insert Property
  const { data: newProperty, error: propError } = await supabase
    .from('properties')
    .insert(propertyData)
    .select()
    .single();

  if (propError) throw propError;
  const propertyId = newProperty.id;

  // 2. Process Floors, Rooms, and Beds sequentially to maintain relationships
  for (const floor of floors) {
    const { data: newFloor, error: floorError } = await supabase
      .from('floors')
      .insert({
        property_id: propertyId,
        floor_name: floor.floor_name,
        floor_order: floor.floor_order,
      })
      .select()
      .single();
      
    if (floorError) throw floorError;
    const floorId = newFloor.id;

    for (const room of floor.rooms) {
      const { data: newRoom, error: roomError } = await supabase
        .from('rooms')
        .insert({
          floor_id: floorId,
          room_number: room.room_number,
          sharing_type: room.sharing_type,
          ac_type: room.ac_type,
          attached_bathroom: room.attached_bathroom,
          base_rent: room.base_rent,
        })
        .select()
        .single();

      if (roomError) throw roomError;
      const roomId = newRoom.id;

      if (room.beds.length > 0) {
        const bedsToInsert = room.beds.map(bed => ({
          room_id: roomId,
          bed_label: bed.bed_label,
          bed_type: bed.bed_type,
          status: 'available' as const,
          rent_override: bed.rent_override,
        }));

        const { error: bedError } = await supabase
          .from('beds')
          .insert(bedsToInsert);

        if (bedError) throw bedError;
      }
    }
  }

  return newProperty;
}
