'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export interface BedInput {
  id: string; // temp id for React keys
  bed_label: string;
  bed_type: 'single' | 'bunk_top' | 'bunk_bottom';
  rent_override: number | null;
}

export interface RoomInput {
  id: string;
  room_number: string;
  sharing_type: 'single' | 'double' | 'triple' | 'four';
  ac_type: 'ac' | 'non_ac';
  attached_bathroom: boolean;
  base_rent: number;
  beds: BedInput[];
}

export interface FloorInput {
  id: string;
  floor_name: string;
  floor_order: number;
  rooms: RoomInput[];
}

interface RoomBedBuilderProps {
  floors: FloorInput[];
  onChange: (floors: FloorInput[]) => void;
  baseRent: number;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export function RoomBedBuilder({ floors, onChange, baseRent }: RoomBedBuilderProps) {
  
  const addFloor = () => {
    const newFloor: FloorInput = {
      id: generateId(),
      floor_name: `Floor ${floors.length + 1}`,
      floor_order: floors.length + 1,
      rooms: []
    };
    onChange([...floors, newFloor]);
  };

  const removeFloor = (floorId: string) => {
    onChange(floors.filter(f => f.id !== floorId));
  };

  const updateFloor = (floorId: string, updates: Partial<FloorInput>) => {
    onChange(floors.map(f => f.id === floorId ? { ...f, ...updates } : f));
  };

  const addRoom = (floorId: string) => {
    const floor = floors.find(f => f.id === floorId);
    if (!floor) return;

    const newRoom: RoomInput = {
      id: generateId(),
      room_number: `${floor.floor_order}0${floor.rooms.length + 1}`,
      sharing_type: 'double',
      ac_type: 'non_ac',
      attached_bathroom: true,
      base_rent: baseRent || 0,
      beds: [
        { id: generateId(), bed_label: 'A', bed_type: 'single', rent_override: null },
        { id: generateId(), bed_label: 'B', bed_type: 'single', rent_override: null }
      ]
    };
    updateFloor(floorId, { rooms: [...floor.rooms, newRoom] });
  };

  const updateRoom = (floorId: string, roomId: string, updates: Partial<RoomInput>) => {
    onChange(floors.map(f => {
      if (f.id !== floorId) return f;
      return {
        ...f,
        rooms: f.rooms.map(r => r.id === roomId ? { ...r, ...updates } : r)
      };
    }));
  };

  const removeRoom = (floorId: string, roomId: string) => {
    onChange(floors.map(f => {
      if (f.id !== floorId) return f;
      return { ...f, rooms: f.rooms.filter(r => r.id !== roomId) };
    }));
  };

  const handleSharingTypeChange = (floorId: string, room: RoomInput, newSharingType: RoomInput['sharing_type']) => {
    const counts = { single: 1, double: 2, triple: 3, four: 4 };
    const count = counts[newSharingType];
    
    let newBeds = [...room.beds];
    if (count > newBeds.length) {
      const labels = ['A', 'B', 'C', 'D'];
      for (let i = newBeds.length; i < count; i++) {
        newBeds.push({
          id: generateId(),
          bed_label: labels[i] || `${i + 1}`,
          bed_type: 'single',
          rent_override: null
        });
      }
    } else if (count < newBeds.length) {
      newBeds = newBeds.slice(0, count);
    }

    updateRoom(floorId, room.id, { sharing_type: newSharingType, beds: newBeds });
  };

  const updateBed = (floorId: string, roomId: string, bedId: string, updates: Partial<BedInput>) => {
    onChange(floors.map(f => {
      if (f.id !== floorId) return f;
      return {
        ...f,
        rooms: f.rooms.map(r => {
          if (r.id !== roomId) return r;
          return {
            ...r,
            beds: r.beds.map(b => b.id === bedId ? { ...b, ...updates } : b)
          };
        })
      };
    }));
  };

  return (
    <div className="space-y-6">
      {floors.map((floor) => (
        <div key={floor.id} className="border border-hairline rounded-lg bg-white overflow-hidden shadow-sm">
          {/* Floor Header */}
          <div className="bg-paper px-4 py-3 border-b border-hairline flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-ink-navy text-white font-mono text-xs px-2 py-1 rounded">F{floor.floor_order}</span>
              <input 
                type="text" 
                value={floor.floor_name}
                onChange={(e) => updateFloor(floor.id, { floor_name: e.target.value })}
                className="font-bold text-ink-navy bg-transparent outline-none focus:border-b border-marigold px-1"
                placeholder="Floor Name (e.g. Ground Floor)"
              />
            </div>
            <button 
              type="button"
              onClick={() => removeFloor(floor.id)}
              className="text-red-500 hover:text-red-700 p-1 rounded"
              title="Remove Floor"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Rooms */}
          <div className="p-4 space-y-4">
            {floor.rooms.map((room) => (
              <div key={room.id} className="border border-dashed border-stub-line rounded-lg p-4 bg-gray-50/50">
                <div className="flex flex-wrap gap-4 items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase font-bold text-ink-60 tracking-wider mb-1">Room No.</label>
                      <input 
                        type="text" 
                        value={room.room_number}
                        onChange={(e) => updateRoom(floor.id, room.id, { room_number: e.target.value })}
                        className="border border-hairline rounded px-2 py-1 text-sm font-mono w-24 focus:ring-2 focus:ring-marigold outline-none"
                      />
                    </div>
                    
                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase font-bold text-ink-60 tracking-wider mb-1">Sharing</label>
                      <select 
                        value={room.sharing_type}
                        onChange={(e) => handleSharingTypeChange(floor.id, room, e.target.value as any)}
                        className="border border-hairline rounded px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-marigold outline-none"
                      >
                        <option value="single">Single</option>
                        <option value="double">Double</option>
                        <option value="triple">Triple</option>
                        <option value="four">Four</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase font-bold text-ink-60 tracking-wider mb-1">Type</label>
                      <select 
                        value={room.ac_type}
                        onChange={(e) => updateRoom(floor.id, room.id, { ac_type: e.target.value as any })}
                        className="border border-hairline rounded px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-marigold outline-none"
                      >
                        <option value="non_ac">Non-AC</option>
                        <option value="ac">AC</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase font-bold text-ink-60 tracking-wider mb-1">Base Rent</label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-ink-30 text-sm">₹</span>
                        <input 
                          type="number" 
                          value={room.base_rent}
                          onChange={(e) => updateRoom(floor.id, room.id, { base_rent: parseInt(e.target.value) || 0 })}
                          className="border border-hairline rounded pl-6 pr-2 py-1 text-sm font-mono w-28 focus:ring-2 focus:ring-marigold outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => removeRoom(floor.id, room.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove Room"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Beds */}
                <div className="mt-4 pt-4 border-t border-hairline">
                  <h4 className="text-[10px] uppercase font-bold text-ink-60 tracking-wider mb-3">Beds in Room</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {room.beds.map((bed) => (
                      <div key={bed.id} className="bg-white border border-hairline rounded p-2 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <input 
                            type="text" 
                            value={bed.bed_label}
                            onChange={(e) => updateBed(floor.id, room.id, bed.id, { bed_label: e.target.value })}
                            className="w-10 text-center font-mono font-bold text-sm border-b border-transparent focus:border-marigold outline-none"
                            placeholder="A"
                          />
                          <select 
                            value={bed.bed_type}
                            onChange={(e) => updateBed(floor.id, room.id, bed.id, { bed_type: e.target.value as any })}
                            className="text-xs border-none bg-gray-50 rounded outline-none"
                          >
                            <option value="single">Single</option>
                            <option value="bunk_bottom">Bunk (Bottom)</option>
                            <option value="bunk_top">Bunk (Top)</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-1 text-xs">
                          <span className="text-ink-30">₹</span>
                          <input 
                            type="number" 
                            value={bed.rent_override === null ? '' : bed.rent_override}
                            onChange={(e) => updateBed(floor.id, room.id, bed.id, { rent_override: e.target.value ? parseInt(e.target.value) : null })}
                            className="w-full font-mono outline-none focus:border-b border-marigold"
                            placeholder="Override rent..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <button 
              type="button"
              onClick={() => addRoom(floor.id)}
              className="flex items-center gap-2 text-sm font-medium text-marigold hover:text-marigold-deep transition-colors px-2 py-1"
            >
              <Plus className="w-4 h-4" /> Add Room to {floor.floor_name}
            </button>
          </div>
        </div>
      ))}

      <button 
        type="button"
        onClick={addFloor}
        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-hairline hover:border-marigold hover:text-marigold text-ink-60 transition-all rounded-lg p-4 font-medium"
      >
        <Plus className="w-5 h-5" /> Add Floor
      </button>

      {floors.length === 0 && (
        <div className="text-center p-8 text-ink-30">
          <p>Start by adding your first floor.</p>
        </div>
      )}
    </div>
  );
}
