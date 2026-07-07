'use client'

import { useState, useTransition } from 'react'
import { Heart } from 'lucide-react'
import { toggleFavorite } from '@/app/actions/seeker'
import { useRouter } from 'next/navigation'

export default function FavoriteButton({ propertyId, isFavorited = false }: { propertyId: string, isFavorited?: boolean }) {
  const [optimisticFavorited, setOptimisticFavorited] = useState(isFavorited)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleToggle = async () => {
    // Optimistic UI update
    setOptimisticFavorited(!optimisticFavorited)
    
    startTransition(async () => {
      const result = await toggleFavorite(propertyId, optimisticFavorited)
      if (result.error && result.status === 401) {
        // Revert on auth error
        setOptimisticFavorited(optimisticFavorited)
        router.push('/auth/login')
      } else if (result.error) {
        // Revert on other error
        setOptimisticFavorited(optimisticFavorited)
        alert(result.error)
      } else if (result.isFavorited !== undefined) {
        setOptimisticFavorited(result.isFavorited)
      }
    })
  }

  return (
    <button 
      onClick={handleToggle}
      disabled={isPending}
      className="p-2 bg-white/80 backdrop-blur rounded-full shadow-sm hover:scale-110 transition-transform active:scale-95 disabled:opacity-50"
      aria-label="Toggle favorite"
    >
      <Heart 
        className={`w-6 h-6 transition-colors ${optimisticFavorited ? 'fill-marigold text-marigold' : 'text-ink-60 hover:text-marigold'}`} 
      />
    </button>
  )
}
