'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bed } from '@/types/bed-builder'
import { X, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { useToast } from '@/components/ui/ToastProvider'
import { supabase } from '@/lib/supabase/client'

interface BedCheckoutSheetProps {
  bed: Bed | null
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export function BedCheckoutSheet({ bed, isOpen, onClose, onSuccess }: BedCheckoutSheetProps) {
  const [isBooking, setIsBooking] = useState(false)
  const { toast } = useToast()

  if (!bed) return null

  const handleBook = async () => {
    setIsBooking(true)
    try {
      // Simulate attempting to book via Supabase RPC or direct update
      // The prevent_double_booking trigger will enforce constraints.
      const { error } = await supabase
        .from('beds')
        .update({ status: 'reserved' }) // Or 'occupied' depending on flow
        .eq('id', bed.id)
        .eq('status', 'available') // Optimistic lock

      if (error) {
        if (error.code === 'P0001') {
          // This matches our custom RAISE EXCEPTION from prevent_double_booking
          toast('Double Booking Prevented', 'Sorry! Someone else just booked this bed.', 'error')
        } else {
          toast('Error', 'Failed to initiate booking.', 'error')
        }
        onClose()
        return
      }

      toast('Seat Reserved!', 'We have sent your interest to the owner.', 'success')
      if (onSuccess) onSuccess()
      onClose()
    } catch (e) {
      toast('Error', 'An unexpected error occurred.', 'error')
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink-navy/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { bounce: 0, duration: 0.2 } }}
            className="fixed bottom-0 left-0 right-0 max-h-[80vh] bg-glass-bg backdrop-blur-xl border-t border-glass-border rounded-t-3xl z-50 p-6 flex flex-col"
          >
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-glass-border rounded-full" />
            
            <button onClick={onClose} className="absolute top-6 right-6 text-ink-60 hover:text-white">
              <X size={24} />
            </button>

            <div className="mt-6 mb-8 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-marigold/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="text-marigold" size={32} />
              </div>
              <h2 className="text-2xl font-display text-white">Bed {bed.number}</h2>
              <p className="text-ink-60">Ready to book your seat?</p>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-glass-border mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-ink-30 text-sm">Monthly Rent</span>
                <span className="text-white font-mono font-bold">₹{bed.price}</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-ink-30 text-sm">Security Deposit</span>
                <span className="text-white font-mono font-bold">₹{bed.price * 2}</span>
              </div>
              <div className="h-px bg-glass-border my-3" />
              <div className="flex justify-between items-center">
                <span className="text-white font-bold">Total to Pay Now</span>
                <span className="text-marigold font-mono font-bold text-xl">₹0</span>
              </div>
              <p className="text-xs text-ink-60 mt-2 text-right">*Payment collected manually by owner</p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-bed-available mb-6">
              <ShieldCheck size={16} />
              <span>Anti-Gravity Double Booking Protection Active</span>
            </div>

            <button
              onClick={handleBook}
              disabled={isBooking}
              className="w-full bg-marigold hover:bg-marigold-deep text-white font-bold py-4 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all active:scale-95 flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {isBooking ? 'Securing...' : 'Send Interest & Reserve'}
              {!isBooking && <ArrowRight size={20} />}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
