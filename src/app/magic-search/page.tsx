'use client'

import { useState } from 'react'
import { Sparkles, Search, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition } from '@/components/ui/PageTransition'
import { GlassCard } from '@/components/ui/GlassCard'
import { PropertyCard } from '@/components/ui/PropertyCard'

export default function MagicSearchPage() {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState<any[]>([])
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setIsSearching(true)
    setHasSearched(true)
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      })
      
      const data = await res.json()
      if (data.properties) {
        setResults(data.properties)
      } else {
        setResults([])
      }
    } catch (err) {
      console.error(err)
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <PageTransition className="min-h-screen bg-paper font-sans pt-20">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-24">
        
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center p-3 bg-marigold/10 rounded-full mb-6">
            <Sparkles className="w-8 h-8 text-marigold" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display text-ink-navy mb-4">Magic Search</h1>
          <p className="text-ink-60 text-lg max-w-2xl mx-auto">
            Describe your perfect place in your own words. Our AI will match you with properties that fit your exact vibe.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.form 
          onSubmit={handleSearch}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative max-w-3xl mx-auto mb-16"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-marigold to-orange-500 rounded-2xl blur-xl opacity-20 animate-pulse-glow" />
          <div className="relative bg-white border border-glass-border backdrop-blur-xl rounded-2xl p-2 flex items-center shadow-2xl">
            <div className="pl-4 pr-2 text-ink-30">
              <Search className="w-6 h-6" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. A quiet single room near KCT with fast wifi and a gym..."
              className="flex-1 bg-transparent border-none text-ink-navy placeholder-ink-30 focus:outline-none focus:ring-0 text-lg py-4"
            />
            <button 
              type="submit"
              disabled={isSearching || !query.trim()}
              className="bg-ink-navy text-white hover:bg-marigold px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50 disabled:hover:bg-ink-navy flex items-center gap-2"
            >
              {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Find Matches'}
            </button>
          </div>
        </motion.form>

        {/* Results */}
        <AnimatePresence mode="wait">
          {hasSearched && !isSearching && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-display text-ink-navy mb-6 flex items-center justify-between border-b border-glass-border pb-4">
                <span>Top Matches</span>
                <span className="text-sm font-sans text-ink-60 bg-paper px-3 py-1 rounded-full border border-glass-border shadow-inner">
                  {results.length} found
                </span>
              </h2>

              {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((property, index) => {
                    const matchScore = Math.round(property.similarity * 100)
                    return (
                      <motion.div
                        key={property.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative group"
                      >
                        <PropertyCard property={property} />
                        
                        {/* Match Score Badge */}
                        <div className="absolute top-4 left-4 z-20">
                          <GlassCard className="!p-2 !py-1 !rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)] border-marigold/30 bg-ink-navy/80 backdrop-blur-md">
                            <Sparkles className="w-3.5 h-3.5 text-marigold" />
                            <span className="text-xs font-bold text-white">{matchScore}% AI Match</span>
                          </GlassCard>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-24">
                  <div className="w-16 h-16 bg-white border border-glass-border rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Search className="w-8 h-8 text-ink-30" />
                  </div>
                  <h3 className="text-xl font-display text-ink-navy mb-2">No perfect matches found</h3>
                  <p className="text-ink-60">Try adjusting your description or keeping it simpler.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
