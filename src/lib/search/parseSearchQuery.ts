import Fuse from 'fuse.js';
import { Database } from '@/types/database';

type Landmark = Database['public']['Tables']['landmarks']['Row'];

export interface ParsedQuery {
  budget: number | null;
  gender: 'male' | 'female' | 'any' | null;
  propertyTypes: string[];
  amenities: string[];
  landmark: Landmark | null;
  suggestions: { text: string; score: number }[];
}

const PROPERTY_TYPES = [
  'boys_pg', 'girls_pg', 'family_rental', 'bachelor_rental',
  'shared_room', 'independent_room', 'apartment', 'hostel', 'co_living'
];

const AMENITIES_LIST = [
  'ac', 'non_ac', 'food', 'wifi', 'washing_machine',
  'parking', 'power_backup', 'cctv', 'attached_bathroom'
];

/**
 * Normalizes budget strings like "7k", "7.5K", "under 7000", "< 7,000"
 */
function extractBudget(query: string): { budget: number | null, remainingQuery: string } {
  let remainingQuery = query;
  let budget: number | null = null;

  // Match patterns like "under 7k", "< 7500", "below 7,000"
  const budgetRegex = /(?:under|below|<)?\s*(?:rs\.?|₹)?\s*(\d+(?:[,.]\d+)?)\s*(k)?\b/i;
  const match = remainingQuery.match(budgetRegex);

  if (match) {
    let numStr = match[1].replace(/,/g, '');
    let num = parseFloat(numStr);
    
    // If 'k' modifier is present, multiply by 1000
    if (match[2] && match[2].toLowerCase() === 'k') {
      num = num * 1000;
    }

    // Only consider it a budget if it's reasonably large or explicitly marked with 'k'
    // This prevents extracting "2" from "2 sharing" as a budget
    if (num > 1000 || match[2]) {
      budget = num;
      // Remove the matched budget part from the query
      remainingQuery = remainingQuery.replace(match[0], '').trim();
    }
  }

  return { budget, remainingQuery };
}

/**
 * Extracts exact match tokens (gender, amenities)
 */
function extractTokens(query: string): { 
  gender: 'male' | 'female' | 'any' | null, 
  amenities: string[], 
  remainingQuery: string 
} {
  let remainingQuery = query;
  let gender: 'male' | 'female' | 'any' | null = null;
  const amenities: string[] = [];

  // Gender extraction
  if (/\b(?:girls|women|female)\b/.test(remainingQuery)) {
    gender = 'female';
    remainingQuery = remainingQuery.replace(/\b(?:girls|women|female)\b/g, '');
  } else if (/\b(?:boys|men|male)\b/.test(remainingQuery)) {
    gender = 'male';
    remainingQuery = remainingQuery.replace(/\b(?:boys|men|male)\b/g, '');
  }

  // Amenities extraction
  AMENITIES_LIST.forEach(amenity => {
    // Basic normalization for matching (e.g., "non ac", "non-ac", "non_ac")
    const regexStr = amenity.replace('_', '[-_\\s]?');
    const regex = new RegExp(`\\b${regexStr}\\b`, 'i');
    if (regex.test(remainingQuery)) {
      amenities.push(amenity);
      remainingQuery = remainingQuery.replace(regex, '');
    }
  });

  // Remove extra spaces
  remainingQuery = remainingQuery.replace(/\s+/g, ' ').trim();

  return { gender, amenities, remainingQuery };
}

/**
 * Main parser function
 */
export function parseSearchQuery(
  rawQuery: string, 
  landmarks: Landmark[]
): ParsedQuery {
  // Step 1: Lowercase + trim
  let remainingQuery = rawQuery.toLowerCase().trim();
  
  // Step 2: Extract & normalize budget tokens
  const budgetResult = extractBudget(remainingQuery);
  const budget = budgetResult.budget;
  remainingQuery = budgetResult.remainingQuery;

  // Step 3: Extract gender/amenity keywords
  const tokenResult = extractTokens(remainingQuery);
  const gender = tokenResult.gender;
  const amenities = tokenResult.amenities;
  remainingQuery = tokenResult.remainingQuery;

  // Clean up filler words
  remainingQuery = remainingQuery
    .replace(/\b(?:near|in|at|with|and|or)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let matchedLandmark: Landmark | null = null;
  const propertyTypes: string[] = [];
  const suggestions: { text: string; score: number }[] = [];

  // Step 4: Fuzzy matching if there's text left
  if (remainingQuery.length > 0) {
    // 4a: Fuzzy match property types
    const propertyTypeFuse = new Fuse(PROPERTY_TYPES, { 
      threshold: 0.4,
      includeScore: true 
    });
    
    // Split remaining query by space to see if any words match property types
    const words = remainingQuery.split(' ');
    const unusedWords: string[] = [];
    
    words.forEach(word => {
      if (word.length < 2) return;
      const typeMatches = propertyTypeFuse.search(word);
      if (typeMatches.length > 0 && typeMatches[0].score! < 0.4) {
        propertyTypes.push(typeMatches[0].item);
      } else {
        unusedWords.push(word);
      }
    });

    remainingQuery = unusedWords.join(' ');

    // 4b: Fuzzy match landmarks
    if (remainingQuery.length > 0) {
      const landmarkFuse = new Fuse(landmarks, {
        keys: ['name', 'type'],
        threshold: 0.4,
        includeScore: true
      });

      const landmarkMatches = landmarkFuse.search(remainingQuery);
      
      if (landmarkMatches.length > 0) {
        // High confidence match
        if (landmarkMatches[0].score! <= 0.35) {
          matchedLandmark = landmarkMatches[0].item;
        } 
        // Borderline matches -> add to suggestions
        else {
          landmarkMatches.slice(0, 3).forEach(match => {
            suggestions.push({
              text: match.item.name,
              score: match.score!
            });
          });
        }
      }
    }
  }

  // Step 5: Combine all extracted filters
  return {
    budget,
    gender,
    propertyTypes,
    amenities,
    landmark: matchedLandmark,
    suggestions
  };
}
