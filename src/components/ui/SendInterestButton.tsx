'use client'

import { useState, useTransition } from 'react'
import { sendInterest } from '@/app/actions/seeker'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Loader2, Send } from 'lucide-react'

export default function SendInterestButton({ propertyId }: { propertyId: string }) {
  const [isPending, startTransition] = useTransition()
  const [isSent, setIsSent] = useState(false)
  const router = useRouter()

  const handleSendInterest = () => {
    startTransition(async () => {
      const result = await sendInterest(propertyId, 'call')
      if (result.error && result.status === 401) {
        router.push('/auth/login')
      } else if (result.error) {
        alert(result.error)
      } else {
        setIsSent(true)
      }
    })
  }

  if (isSent) {
    return (
      <button 
        disabled
        className="w-full bg-green-50 text-green-700 border border-green-200 font-bold py-4 px-6 rounded-full flex items-center justify-center uppercase tracking-wider text-sm transition-all"
      >
        <CheckCircle2 className="w-5 h-5 mr-2" /> Request Sent
      </button>
    )
  }

  return (
    <button 
      onClick={handleSendInterest}
      disabled={isPending}
      className="w-full bg-ink-navy text-white hover:bg-ink-80 font-bold py-4 px-6 rounded-full flex items-center justify-center uppercase tracking-wider text-sm transition-all active:scale-95 disabled:opacity-70 shadow-ticket"
    >
      {isPending ? (
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
      ) : (
        <Send className="w-5 h-5 mr-2" />
      )}
      Request Callback
    </button>
  )
}
