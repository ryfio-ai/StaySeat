export type BedStatus = 'available' | 'occupied' | 'reserved' | 'maintenance' | 'selected';

export type ToolMode = 'select' | 'add_room' | 'add_bed' | 'add_door' | 'add_window' | 'measure' | 'delete';

export interface Bed {
  id: string;
  roomId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  number: string;
  status: BedStatus;
  price: number;
}

export interface Room {
  id: string;
  floorId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sharingType: 'single' | 'double' | 'triple' | 'four';
}

export interface Floor {
  id: string;
  propertyId: string;
  name: string;
  order: number;
  width: number;
  height: number;
  rooms: Room[];
  beds: Bed[];
}

export interface DragState {
  isDragging: boolean;
  itemType: 'bed' | 'room' | null;
  itemId: string | null;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  offsetX: number;
  offsetY: number;
}
