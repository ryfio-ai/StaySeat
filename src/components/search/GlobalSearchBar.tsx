import React, { useState, useEffect } from 'react';
import { Search, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseSearchQuery, ParsedQuery } from '@/lib/search/parseSearchQuery';
import { useQuery } from '@tanstack/react-query';
import { getLandmarks } from '@/lib/queries';


interface GlobalSearchBarProps {
  onSearch: (parsedQuery: ParsedQuery, rawQuery: string) => void;
  initialQuery?: string;
  className?: string;
}

export function GlobalSearchBar({ onSearch, initialQuery = '', className = '' }: GlobalSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [isFocused, setIsFocused] = useState(false);
  const [parsed, setParsed] = useState<ParsedQuery | null>(null);

  const { data: landmarks } = useQuery({
    queryKey: ['landmarks'],
    queryFn: getLandmarks,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours (mostly static)
  });

  // Update live parsed results for suggestions
  useEffect(() => {
    if (query.length > 2 && landmarks) {
      setParsed(parseSearchQuery(query, landmarks));
    } else {
      setParsed(null);
    }
  }, [query, landmarks]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!landmarks) return;
    
    const finalParsed = parseSearchQuery(query, landmarks);
    onSearch(finalParsed, query);
    setIsFocused(false);
  };

  const handleSuggestionClick = (suggestionText: string) => {

    // A better approach for the MVP is simply replacing the query with the suggestion
    // or replacing the unmatched part. Let's just set query to the suggestion.
    setQuery(suggestionText);
    
    if (landmarks) {
      const finalParsed = parseSearchQuery(suggestionText, landmarks);
      onSearch(finalParsed, suggestionText);
      setIsFocused(false);
    }
  };

  return (
    <div className={`relative w-full max-w-2xl mx-auto ${className}`}>
      <form onSubmit={handleSubmit} className="relative z-20">
        <div className={`
          flex items-center bg-white rounded-full border-2 overflow-hidden transition-all duration-300
          ${isFocused ? 'border-primary-500 shadow-lg shadow-primary-500/10' : 'border-gray-200 shadow-sm'}
        `}>
          <div className="pl-4 pr-2 text-gray-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Search by college, area, 'girls pg', 'under 7000'..."
            className="w-full py-3 pr-4 outline-none text-gray-800 placeholder:text-gray-400 bg-transparent"
          />
          <button 
            type="submit"
            className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-6 rounded-full mx-1 my-1 transition-colors"
          >
            Find
          </button>
        </div>
      </form>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {isFocused && parsed && parsed.suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 z-10 overflow-hidden"
          >
            <div className="p-2">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-2">
                Did you mean?
              </div>
              {parsed.suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-lg text-left transition-colors"
                >
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700 font-medium">{suggestion.text}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
