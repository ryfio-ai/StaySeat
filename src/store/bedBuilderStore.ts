import { create } from 'zustand'
import { Bed, Room, Floor, ToolMode, DragState } from '@/types/bed-builder'

interface BedBuilderState {
  // State
  floors: Floor[]
  activeFloorId: string | null
  toolMode: ToolMode
  dragState: DragState
  selectedId: string | null
  
  // History
  history: { floors: Floor[] }[]
  historyIndex: number
  
  // Actions
  setToolMode: (mode: ToolMode) => void
  setActiveFloor: (id: string) => void
  addRoom: (x: number, y: number, width: number, height: number) => void
  addBed: (roomId: string, x: number, y: number) => void
  updateBed: (id: string, updates: Partial<Bed>) => void
  updateRoom: (id: string, updates: Partial<Room>) => void
  deleteItem: (id: string, type: 'bed' | 'room') => void
  
  // Drag handling
  setDragState: (state: Partial<DragState>) => void
  commitDrag: () => void
  
  // Undo/Redo
  undo: () => void
  redo: () => void
  saveHistory: () => void
}

const generateId = () => Math.random().toString(36).substr(2, 9)

export const useBedBuilderStore = create<BedBuilderState>((set, get) => ({
  floors: [],
  activeFloorId: null,
  toolMode: 'select',
  dragState: {
    isDragging: false,
    itemType: null,
    itemId: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    offsetX: 0,
    offsetY: 0,
  },
  selectedId: null,
  history: [],
  historyIndex: -1,

  setToolMode: (mode) => set({ toolMode: mode }),
  
  setActiveFloor: (id) => set({ activeFloorId: id }),

  saveHistory: () => {
    const { floors, history, historyIndex } = get()
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push({ floors: JSON.parse(JSON.stringify(floors)) })
    if (newHistory.length > 50) newHistory.shift()
    set({ history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex } = get()
    if (historyIndex > 0) {
      set({ 
        floors: JSON.parse(JSON.stringify(history[historyIndex - 1].floors)),
        historyIndex: historyIndex - 1 
      })
    }
  },

  redo: () => {
    const { history, historyIndex } = get()
    if (historyIndex < history.length - 1) {
      set({ 
        floors: JSON.parse(JSON.stringify(history[historyIndex + 1].floors)),
        historyIndex: historyIndex + 1 
      })
    }
  },

  addRoom: (x, y, width, height) => {
    const { floors, activeFloorId, saveHistory } = get()
    if (!activeFloorId) return

    saveHistory()
    
    const newRoom: Room = {
      id: `room_${generateId()}`,
      floorId: activeFloorId,
      x, y, width, height,
      label: 'New Room',
      sharingType: 'double'
    }

    set({
      floors: floors.map(f => f.id === activeFloorId ? { ...f, rooms: [...f.rooms, newRoom] } : f)
    })
  },

  addBed: (roomId, x, y) => {
    const { floors, activeFloorId, saveHistory } = get()
    if (!activeFloorId) return

    saveHistory()

    const newBed: Bed = {
      id: `bed_${generateId()}`,
      roomId,
      x, y,
      width: 60, height: 100,
      number: 'B1',
      status: 'available',
      price: 5000
    }

    set({
      floors: floors.map(f => f.id === activeFloorId ? { ...f, beds: [...f.beds, newBed] } : f)
    })
  },

  updateBed: (id, updates) => {
    const { floors, saveHistory } = get()
    saveHistory()
    
    set({
      floors: floors.map(f => ({
        ...f,
        beds: f.beds.map(b => b.id === id ? { ...b, ...updates } : b)
      }))
    })
  },

  updateRoom: (id, updates) => {
    const { floors, saveHistory } = get()
    saveHistory()
    
    set({
      floors: floors.map(f => ({
        ...f,
        rooms: f.rooms.map(r => r.id === id ? { ...r, ...updates } : r)
      }))
    })
  },

  deleteItem: (id, type) => {
    const { floors, saveHistory } = get()
    saveHistory()
    
    set({
      floors: floors.map(f => ({
        ...f,
        rooms: type === 'room' ? f.rooms.filter(r => r.id !== id) : f.rooms,
        beds: type === 'bed' ? f.beds.filter(b => b.id !== id) : type === 'room' ? f.beds.filter(b => b.roomId !== id) : f.beds
      }))
    })
  },

  setDragState: (newState) => {
    set(state => ({ dragState: { ...state.dragState, ...newState } }))
  },

  commitDrag: () => {
    const { dragState, get: storeGet } = get() as any;
    if (!dragState.isDragging || !dragState.itemId) return;

    // We'd add snap to grid and collision detection here
    const snappedX = Math.round(dragState.currentX / 20) * 20;
    const snappedY = Math.round(dragState.currentY / 20) * 20;

    if (dragState.itemType === 'bed') {
      get().updateBed(dragState.itemId, { x: snappedX, y: snappedY });
    } else if (dragState.itemType === 'room') {
      get().updateRoom(dragState.itemId, { x: snappedX, y: snappedY });
    }

    set({
      dragState: {
        isDragging: false,
        itemType: null,
        itemId: null,
        startX: 0, startY: 0, currentX: 0, currentY: 0, offsetX: 0, offsetY: 0
      }
    })
  }
}))
