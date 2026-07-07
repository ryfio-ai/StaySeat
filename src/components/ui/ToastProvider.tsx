'use client'

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Info, CheckCircle2, AlertTriangle, X } from 'lucide-react'

type ToastType = 'info' | 'success' | 'warning' | 'error'

interface Toast {
  id: string
  title: string
  message?: string
  type: ToastType
}

interface ToastContextValue {
  toast: (title: string, message?: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((title: string, message?: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts((prev) => [...prev, { id, title, message, type }])

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onClose={() => removeToast(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const getIcon = () => {
    switch (toast.type) {
      case 'success': return <CheckCircle2 className="text-bed-available" size={20} />
      case 'warning': return <AlertTriangle className="text-marigold" size={20} />
      case 'error': return <AlertTriangle className="text-red-400" size={20} />
      default: return <Info className="text-blue-400" size={20} />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className="bg-glass-bg border border-glass-border backdrop-blur-xl p-4 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] min-w-[300px] flex items-start gap-3 pointer-events-auto"
    >
      <div className="mt-0.5">{getIcon()}</div>
      <div className="flex-1">
        <h4 className="text-white font-bold text-sm">{toast.title}</h4>
        {toast.message && <p className="text-ink-60 text-xs mt-1">{toast.message}</p>}
      </div>
      <button onClick={onClose} className="text-ink-60 hover:text-white transition-colors">
        <X size={16} />
      </button>
    </motion.div>
  )
}
