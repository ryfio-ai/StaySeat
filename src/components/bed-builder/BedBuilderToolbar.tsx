'use client'

import { useBedBuilderStore } from '@/store/bedBuilderStore'
import { ToolMode } from '@/types/bed-builder'
import { 
  MousePointer2, Square, BedDouble, 
  DoorOpen, AppWindow, Ruler, Trash2, 
  Undo2, Redo2, Save
} from 'lucide-react'

export function BedBuilderToolbar() {
  const { toolMode, setToolMode, undo, redo, history, historyIndex } = useBedBuilderStore()

  const tools: { id: ToolMode, icon: any, label: string }[] = [
    { id: 'select', icon: MousePointer2, label: 'Select / Move' },
    { id: 'add_room', icon: Square, label: 'Add Room' },
    { id: 'add_bed', icon: BedDouble, label: 'Add Bed' },
    { id: 'add_door', icon: DoorOpen, label: 'Add Door' },
    { id: 'add_window', icon: AppWindow, label: 'Add Window' },
    { id: 'measure', icon: Ruler, label: 'Measure' },
    { id: 'delete', icon: Trash2, label: 'Delete' },
  ]

  return (
    <div className="w-16 bg-glass-bg border-r border-glass-border flex flex-col items-center py-4 gap-4 z-10 backdrop-blur-md">
      {tools.map(tool => (
        <button
          key={tool.id}
          onClick={() => setToolMode(tool.id)}
          className={`p-3 rounded-xl transition-all ${
            toolMode === tool.id 
              ? 'bg-marigold text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]' 
              : 'text-ink-60 hover:bg-black/5 hover:text-ink-navy'
          }`}
          title={tool.label}
        >
          <tool.icon size={20} />
        </button>
      ))}

      <div className="w-8 h-px bg-glass-border my-2" />

      <button 
        onClick={undo} 
        disabled={historyIndex <= 0}
        className="p-3 rounded-xl text-ink-60 hover:bg-black/5 hover:text-ink-navy disabled:opacity-30 transition-all"
        title="Undo"
      >
        <Undo2 size={20} />
      </button>
      <button 
        onClick={redo}
        disabled={historyIndex >= history.length - 1}
        className="p-3 rounded-xl text-ink-60 hover:bg-black/5 hover:text-ink-navy disabled:opacity-30 transition-all"
        title="Redo"
      >
        <Redo2 size={20} />
      </button>

      <div className="flex-1" />

      <button className="p-3 rounded-xl text-bed-available hover:bg-bed-available/10 transition-all" title="Save Layout">
        <Save size={20} />
      </button>
    </div>
  )
}
