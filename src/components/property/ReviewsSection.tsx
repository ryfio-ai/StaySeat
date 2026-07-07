'use client'

import { useState, useTransition } from 'react'
import { Star, MessageSquare } from 'lucide-react'
import { ReviewWithUser } from '@/lib/queries/reviews'
import { submitReview } from '@/app/actions/reviews'
import { useRouter } from 'next/navigation'

export default function ReviewsSection({ propertyId, initialReviews }: { propertyId: string, initialReviews: ReviewWithUser[] }) {
  const reviews = initialReviews
  const [showForm, setShowForm] = useState(false)
  
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0

  return (
    <section className="bg-white p-5 rounded-xl shadow-ticket border border-hairline relative mt-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-display flex items-center text-ink-navy mb-1">
            <Star className="w-5 h-5 mr-2 text-marigold fill-marigold" />
            Reviews & Ratings
          </h2>
          <div className="flex items-center text-sm">
            <span className="font-bold text-lg mr-2">{averageRating}</span>
            <span className="text-ink-60">({reviews.length} reviews)</span>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-ink-navy hover:bg-ink-80 text-white font-bold py-2 px-4 rounded-full uppercase tracking-wider text-xs shadow-sm transition-transform active:scale-95"
        >
          {showForm ? 'Cancel' : 'Write Review'}
        </button>
      </div>

      {showForm && (
        <ReviewForm 
          propertyId={propertyId} 
          onSuccess={() => {
            setShowForm(false)
            // In a real app we might optimistically add it or refetch, 
            // but Server Action revalidatePath handles it after refresh.
            // For now, let's just instruct the user it worked.
          }} 
        />
      )}

      {reviews.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="w-8 h-8 text-ink-30 mx-auto mb-2" />
          <p className="text-ink-60 text-sm">No reviews yet. Be the first to review!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map(review => (
            <div key={review.id} className="border-t border-dashed border-stub-line pt-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-paper rounded-full flex items-center justify-center font-bold text-ink-navy text-xs mr-3">
                    {review.user?.full_name?.[0]?.toUpperCase() || 'A'}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-ink-navy">{review.user?.full_name || 'Anonymous'}</p>
                    <p className="text-[10px] text-ink-60 uppercase tracking-wider">
                      {new Date(review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star 
                      key={star}
                      className={`w-3 h-3 ${star <= review.rating ? 'text-marigold fill-marigold' : 'text-ink-30'}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-ink-60 leading-relaxed pl-11">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function ReviewForm({ propertyId, onSuccess }: { propertyId: string, onSuccess: () => void }) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) return alert('Please select a rating')

    startTransition(async () => {
      const result = await submitReview(propertyId, rating, comment)
      if (result.error && result.status === 401) {
        router.push('/auth/login')
      } else if (result.error) {
        alert(result.error)
      } else {
        alert('Review submitted successfully!')
        onSuccess()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="bg-paper p-4 rounded-lg mb-8 border border-hairline">
      <div className="mb-4">
        <label className="block text-xs font-bold text-ink-60 uppercase tracking-wider mb-2">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              onClick={() => setRating(star)}
              className="p-1 focus:outline-none"
            >
              <Star 
                className={`w-6 h-6 transition-colors ${
                  star <= (hoveredRating || rating) ? 'text-marigold fill-marigold' : 'text-ink-30'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      
      <div className="mb-4">
        <label className="block text-xs font-bold text-ink-60 uppercase tracking-wider mb-2">Review (Optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full bg-white border border-hairline rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-marigold min-h-[100px]"
          placeholder="Share your experience..."
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-marigold hover:bg-marigold-deep text-white font-bold py-3 rounded-lg uppercase tracking-wider text-xs transition-colors disabled:opacity-70"
      >
        {isPending ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  )
}
