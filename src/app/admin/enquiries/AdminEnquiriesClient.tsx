'use client'

import { useState, useTransition } from 'react'
import { EnquiryWithDetails } from '@/lib/queries/admin'
import { forwardEnquiry } from '@/app/actions/admin'
import { CheckCircle2, User, Phone, Mail, Clock } from 'lucide-react'

export default function AdminEnquiriesClient({ initialEnquiries }: { initialEnquiries: EnquiryWithDetails[] }) {
  const [enquiries, setEnquiries] = useState(initialEnquiries)
  const [isPending, startTransition] = useTransition()

  const handleForward = (enquiryId: string) => {
    startTransition(async () => {
      const result = await forwardEnquiry(enquiryId)
      if (result.success) {
        setEnquiries(prev => prev.map(e => e.id === enquiryId ? { ...e, status: 'forwarded' } : e))
      } else {
        alert(result.error)
      }
    })
  }

  const newEnquiries = enquiries.filter(e => e.status === 'new')
  const processedEnquiries = enquiries.filter(e => e.status !== 'new')

  return (
    <div className="space-y-8">
      {/* New Leads */}
      <section>
        <h2 className="text-xl font-display text-ink-navy mb-4 flex items-center">
          <span className="w-3 h-3 bg-marigold rounded-full mr-2"></span>
          New Leads ({newEnquiries.length})
        </h2>
        {newEnquiries.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-ticket border border-hairline text-center text-ink-60">
            No new leads at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {newEnquiries.map(enquiry => (
              <EnquiryCard key={enquiry.id} enquiry={enquiry} onForward={() => handleForward(enquiry.id)} isPending={isPending} />
            ))}
          </div>
        )}
      </section>

      {/* Processed Leads */}
      <section>
        <h2 className="text-xl font-display text-ink-navy mb-4 opacity-70">
          Processed Leads ({processedEnquiries.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-70">
          {processedEnquiries.map(enquiry => (
            <EnquiryCard key={enquiry.id} enquiry={enquiry} disabled />
          ))}
        </div>
      </section>
    </div>
  )
}

function EnquiryCard({ enquiry, onForward, isPending, disabled }: { enquiry: EnquiryWithDetails, onForward?: () => void, isPending?: boolean, disabled?: boolean }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-ticket border border-hairline relative">
      {/* Status Badge */}
      <div className={`absolute top-4 right-4 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm
        ${enquiry.status === 'new' ? 'bg-blue-100 text-blue-700' : 
          enquiry.status === 'forwarded' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
      >
        {enquiry.status}
      </div>

      <h3 className="font-display text-lg text-ink-navy mb-4 pr-16">{enquiry.properties?.title || 'Unknown Property'}</h3>
      
      <div className="space-y-3 mb-6">
        <div className="flex items-center text-sm text-ink-60">
          <User className="w-4 h-4 mr-2" />
          {enquiry.seeker?.full_name || 'Anonymous'}
        </div>
        <div className="flex items-center text-sm text-ink-60">
          <Phone className="w-4 h-4 mr-2" />
          {enquiry.seeker?.phone || 'No phone'}
        </div>
        <div className="flex items-center text-sm text-ink-60">
          <Mail className="w-4 h-4 mr-2" />
          {enquiry.seeker?.email || 'No email'}
        </div>
        <div className="flex items-center text-xs text-ink-30">
          <Clock className="w-3 h-3 mr-1" />
          {new Date(enquiry.created_at).toLocaleDateString()}
        </div>
      </div>

      {!disabled && onForward && (
        <button
          onClick={onForward}
          disabled={isPending}
          className="w-full bg-marigold hover:bg-marigold-deep text-white font-bold py-3 rounded-full flex items-center justify-center uppercase tracking-wider text-xs transition-transform active:scale-95 disabled:opacity-70 shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Forward to Owner
        </button>
      )}
    </div>
  )
}
