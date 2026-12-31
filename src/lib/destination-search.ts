import type { DestinationCategory } from '@/data/destinations';

export interface SearchableDestination {
  slug: string;
  name: string;
  regionLabel: string;
  country: string;
  category: DestinationCategory;
  featured?: boolean;
  tagline: string;
  duration: string;
  priceFrom: string;
  bestSeason: string;
  visaStatus: string;
  idealFor: string[];
  image: string;
  imageAlt: string;
  highlights: string[];
}

export type SearchMode = 'idle' | 'exact' | 'related' | 'popular';

export interface DestinationSearchResult {
  mode: SearchMode;
  query: string;
  results: SearchableDestination[];
  heading?: string;
  reason?: string;
}

interface VibeGroup {
  label: string;
  keywords: string[];
  targetTerms: string[];
  slugBoosts: string[];
}

const VIBE_GROUPS: VibeGroup[] = [
  {
    label: 'beach & island trips',
    keywords: [
      'goa', 'maldives', 'phuket', 'krabi', 'mauritius', 'srilanka', 'sri lanka', 'andaman',
      'lakshadweep', 'beach', 'beaches', 'sea', 'ocean', 'island', 'islands', 'swim',
      'lagoon', 'coastal', 'coast', 'resort', 'tropical', 'sand', 'villa', 'pool',
      'snorkeling', 'sunset', 'water sports', 'phi phi', 'langkawi', 'boracay',
    ],
    targetTerms: ['lagoon', 'beach', 'island', 'tropical', 'villa', 'cliff', 'coastal', 'ocean', 'andaman'],
    slugBoosts: ['bali', 'thailand'],
  },
  {
    label: 'mountain & snow trips',
    keywords: [
      'ladakh', 'leh', 'mussoorie', 'ooty', 'darjeeling', 'nainital', 'sikkim', 'gangtok',
      'spiti', 'kasol', 'dharamshala', 'mcleodganj', 'gulmarg', 'pahalgam', 'rohtang',
      'swiss', 'switzerland', 'alps', 'mountain', 'mountains', 'hill', 'hills', 'hill station',
      'snow', 'snowfall', 'winter', 'cold', 'ice', 'trek', 'valley', 'lake', 'pine',
      'himalaya', 'himalayan', 'himachal', 'uttarakhand', 'shikara', 'houseboat',
    ],
    targetTerms: ['snow', 'mountain', 'pine', 'alpine', 'valley', 'ridge', 'himalayan', 'lake', 'hill', 'meadow'],
    slugBoosts: ['shimla-manali', 'kashmir', 'shimla-weekend'],
  },
  {
    label: 'honeymoon & romantic getaways',
    keywords: [
      'honeymoon', 'couple', 'couples', 'romantic', 'romance', 'anniversary', 'wedding',
      'paris', 'france', 'europe', 'italy', 'venice', 'rome', 'santorini', 'greece',
      'prague', 'vienna', 'austria', 'amsterdam', 'spain', 'love', 'private',
    ],
    targetTerms: ['honeymoon', 'couple', 'couples', 'villa', 'houseboat', 'sunset', 'shikara', 'private'],
    slugBoosts: ['bali', 'kashmir', 'shimla-manali', 'dubai'],
  },
  {
    label: 'international city & family trips',
    keywords: [
      'city', 'modern', 'luxury', 'shopping', 'shop', 'mall', 'desert', 'dune', 'safari',
      'burj', 'abu dhabi', 'qatar', 'doha', 'oman', 'muscat', 'london', 'uk', 'england',
      'usa', 'america', 'new york', 'japan', 'tokyo', 'kyoto', 'korea', 'seoul', 'malaysia',
      'kuala lumpur', 'hong kong', 'macau', 'australia', 'sydney', 'canada', 'universal',
      'disney', 'disneyland', 'kids', 'children', 'theme park', 'skyline', 'tower', 'bullet',
      'train', 'wall', 'great wall', 'marina', 'night', 'cruise',
    ],
    targetTerms: ['skyline', 'city', 'desert', 'theme park', 'kids', 'universal', 'bullet', 'mall', 'cruise', 'safari'],
    slugBoosts: ['dubai', 'singapore', 'china', 'thailand'],
  },
  {
    label: 'nature & culture escapes',
    keywords: [
      'kerala', 'munnar', 'alleppey', 'kochi', 'wayanad', 'coorg', 'backwaters', 'nature',
      'green', 'forest', 'jungle', 'waterfall', 'temple', 'temples', 'culture', 'cultural',
      'heritage', 'spiritual', 'yoga', 'wellness', 'spa', 'calm', 'peaceful', 'quiet',
      'rajasthan', 'jaipur', 'udaipur', 'jaisalmer', 'vietnam', 'hanoi', 'cambodia',
    ],
    targetTerms: ['temple', 'heritage', 'jungle', 'forest', 'garden', 'wellness', 'terrace', 'quiet', 'calm'],
    slugBoosts: ['bali', 'kashmir', 'china', 'shimla-weekend'],
  },
  {
    label: 'family & group trips',
    keywords: [
      'family', 'families', 'parents', 'senior', 'seniors', 'grandparents', 'friends',
      'group', 'groups', 'office', 'corporate', 'team', 'mice', 'bachelor', 'veg', 'jain',
      'vegetarian', 'food', 'easy', 'safe',
    ],
    targetTerms: ['families', 'family', 'seniors', 'senior', 'friends', 'groups', 'kids'],
    slugBoosts: ['singapore', 'dubai', 'shimla-manali', 'thailand'],
  },
  {
    label: 'short & budget-friendly trips',
    keywords: [
      'budget', 'cheap', 'affordable', 'low cost', 'economy', 'short', 'weekend', 'quick',
      '3 day', '4 day', '3 night', '4 night', 'long weekend', 'value', 'saving',
    ],
    targetTerms: ['weekend', 'short', '3 nights', '4 nights'],
    slugBoosts: ['shimla-weekend', 'shimla-manali', 'kashmir'],
  },
  {
    label: 'India (no visa) trips',
    keywords: [
      'india', 'indian', 'domestic', 'no visa', 'without visa', 'local', 'desh', 'bharat',
      'north india', 'south india', 'within india',
    ],
    targetTerms: ['domestic', 'no visa', 'india'],
    slugBoosts: ['shimla-manali', 'shimla-weekend', 'kashmir'],
  },
  {
    label: 'international & visa-assisted trips',
    keywords: [
      'abroad', 'international', 'foreign', 'overseas', 'world', 'asia', 'visa', 'visa free',
      'visa-free', 'e-visa', 'evisa', 'passport', 'flight', 'flights',
    ],
    targetTerms: ['international', 'visa', 'e-visa', 'visa-free'],
    slugBoosts: ['thailand', 'dubai', 'singapore', 'bali', 'china'],
  },
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[₹,–—\-/•*&'’"()!?.,:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractPriceNumber(priceFrom: string): number {
  const digits = priceFrom.replace(/[^\d]/g, '');
  const n = Number.parseInt(digits, 10);
  return Number.isFinite(n) && n > 0 ? n : Number.POSITIVE_INFINITY;
}

function parseBudgetLimit(rawQuery: string): number | null {
  const q = rawQuery.toLowerCase().replace(/,/g, '');
  const match = q.match(/(?:under|below|max|within|less than|<=?|₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|lakh)?\b/);
  if (!match) return null;

  const hasBudgetCue =
    /(under|below|max|within|budget|cheap|less|₹|rs\.?|inr|\d\s*k\b|\d\s*thousand|\d{4,6})/i.test(q);
  if (!hasBudgetCue) return null;

  let amount = Number.parseFloat(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const unit = match[2];
  if (unit === 'k' || unit === 'thousand') amount *= 1000;
  else if (unit === 'lakh') amount *= 100000;
  else if (amount < 200) return null; // avoid matching "3 days" or "5 nights"

  return Math.round(amount);
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function getPopular(items: SearchableDestination[], count = 3): SearchableDestination[] {
  return [...items]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, count);
}

function buildHaystack(d: SearchableDestination): string {
  return normalize(
    [
      d.slug.replace(/-/g, ' '),
      d.name,
      d.country,
      d.regionLabel,
      d.category === 'domestic' ? 'india domestic' : 'abroad international',
      d.tagline,
      d.duration,
      d.priceFrom,
      d.bestSeason,
      d.visaStatus,
      d.idealFor.join(' '),
      d.highlights.join(' '),
    ].join(' ')
  );
}

function phraseMatches(normalizedQuery: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(normalizedQuery);
}

export function searchDestinations(
  items: SearchableDestination[],
  rawQuery: string
): DestinationSearchResult {
  const cleanDisplay = rawQuery.trim();
  const q = normalize(cleanDisplay);
  if (!q) {
    return { mode: 'idle', query: '', results: [] };
  }

  const tokens = q.split(' ').filter((t) => t.length >= 2);

  // 1. Check budget queries (e.g. "under 30000", "under 30k", "₹25,000")
  const budgetLimit = parseBudgetLimit(cleanDisplay);
  if (budgetLimit !== null) {
    const withinBudget = items
      .filter((d) => extractPriceNumber(d.priceFrom) <= budgetLimit)
      .sort((a, b) => extractPriceNumber(a.priceFrom) - extractPriceNumber(b.priceFrom));
    if (withinBudget.length > 0) {
      return {
        mode: 'exact',
        query: cleanDisplay,
        results: withinBudget,
        heading: `Trips under ₹${budgetLimit.toLocaleString('en-IN')}`,
      };
    }
    const cheapest = [...items]
      .sort((a, b) => extractPriceNumber(a.priceFrom) - extractPriceNumber(b.priceFrom))
      .slice(0, 3);
    return {
      mode: 'related',
      query: cleanDisplay,
      results: cheapest,
      heading: `Lowest-priced trips`,
      reason: `No trip starts under ₹${budgetLimit.toLocaleString('en-IN')} yet — here are our most affordable options.`,
    };
  }

  // 2. Direct / strong matches
  const directScored = items
    .map((d) => {
      const nameNorm = normalize(d.name);
      const countryNorm = normalize(d.country);
      const regionNorm = normalize(d.regionLabel);
      const haystack = buildHaystack(d);
      let score = 0;
      let placeMatch = false;

      if (nameNorm === q || countryNorm === q) {
        score += 120;
        placeMatch = true;
      } else if (nameNorm.startsWith(q) || countryNorm.startsWith(q)) {
        score += 90;
        placeMatch = true;
      } else if (nameNorm.includes(q)) {
        score += 75;
        placeMatch = true;
      } else if (countryNorm.includes(q) || regionNorm.includes(q)) {
        score += 55;
        placeMatch = true;
      } else if (haystack.includes(q)) {
        score += 30;
      }

      if (tokens.length > 1) {
        let matchedTokens = 0;
        for (const t of tokens) {
          if (nameNorm.includes(t)) {
            score += 24;
            matchedTokens++;
            placeMatch = true;
          } else if (countryNorm.includes(t) || regionNorm.includes(t)) {
            score += 18;
            matchedTokens++;
            placeMatch = true;
          } else if (haystack.includes(t)) {
            score += 10;
            matchedTokens++;
          }
        }
        if (matchedTokens === tokens.length) {
          score += 20;
        } else if (!haystack.includes(q) && !placeMatch) {
          // Avoid noisy partial matches like "visa free" hitting every trip with "visa"
          score = 0;
        }
      }

      if (d.featured && score > 0) score += 2;
      return { item: d, score, placeMatch };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (directScored.length > 0) {
    const hasPlaceMatch = directScored.some((x) => x.placeMatch);
    let results = directScored.map((x) => x.item);

    // For vibe/activity searches (e.g. "beach") with few literal hits, include closely related trips
    if (!hasPlaceMatch && results.length < 3) {
      const vibeGroups = VIBE_GROUPS.filter((g) =>
        g.keywords.some((kw) => phraseMatches(q, normalize(kw)))
      );
      if (vibeGroups.length > 0) {
        const seen = new Set(results.map((r) => r.slug));
        const extras = items
          .filter((d) => !seen.has(d.slug) && vibeGroups.some((g) => g.slugBoosts.includes(d.slug)))
          .slice(0, 3 - results.length);
        results = [...results, ...extras];
      }
    }

    return {
      mode: 'exact',
      query: cleanDisplay,
      results,
      heading: `${results.length} matching ${results.length === 1 ? 'trip' : 'trips'} for "${cleanDisplay}"`,
    };
  }

  // 3. Fuzzy spelling / typo matches (e.g. "thailnd", "kasmir", "duabi", "shmla")
  const fuzzyScored = items
    .map((d) => {
      const candidateWords = [
        ...normalize(d.name).split(' '),
        ...normalize(d.country).split(' '),
        ...normalize(d.regionLabel).split(' '),
      ].filter((w) => w.length >= 3);

      let bestDist = Infinity;
      const queryWords = tokens.length > 0 ? tokens : [q];
      for (const qw of queryWords) {
        if (qw.length < 3) continue;
        const maxDist = qw.length <= 4 ? 1 : 2;
        for (const cw of candidateWords) {
          const dist = levenshtein(qw, cw);
          if (dist <= maxDist && dist < bestDist) {
            bestDist = dist;
          }
          // Prefix tolerance for longer words (e.g. "singap" -> "singapore")
          if (qw.length >= 4 && cw.startsWith(qw) && bestDist > 1) {
            bestDist = 1;
          }
        }
      }
      return { item: d, dist: bestDist };
    })
    .filter((x) => x.dist < Infinity)
    .sort((a, b) => a.dist - b.dist);

  if (fuzzyScored.length > 0) {
    const matched = fuzzyScored.map((x) => x.item);
    return {
      mode: 'related',
      query: cleanDisplay,
      results: matched,
      heading: `Closest matches for "${cleanDisplay}"`,
      reason: `No exact match for "${cleanDisplay}" — did you mean ${matched[0].name}?`,
    };
  }

  // 4. Vibe / nearby destination / synonym matches (e.g. "goa", "paris", "ladakh", "beach")
  const matchedGroups = VIBE_GROUPS.filter((g) =>
    g.keywords.some((kw) => phraseMatches(q, normalize(kw)) || (q.length >= 4 && normalize(kw).includes(q)))
  );

  if (matchedGroups.length > 0) {
    const relatedScores = items.map((d) => {
      const haystack = buildHaystack(d);
      let score = 0;
      for (const group of matchedGroups) {
        if (group.slugBoosts.includes(d.slug)) score += 30;
        for (const term of group.targetTerms) {
          if (haystack.includes(normalize(term))) score += 6;
        }
      }
      if (d.featured && score > 0) score += 2;
      return { item: d, score };
    });

    const related = relatedScores
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.item);

    if (related.length > 0) {
      const label = matchedGroups[0].label;
      return {
        mode: 'related',
        query: cleanDisplay,
        results: related,
        heading: `Related ${label}`,
        reason: `We don't have an exact trip for "${cleanDisplay}" — here are related ${label} you might like.`,
      };
    }
  }

  // 5. Fallback: never leave the user with zero results
  return {
    mode: 'popular',
    query: cleanDisplay,
    results: getPopular(items, 3),
    heading: 'Popular trips travelers love',
    reason: `No exact match for "${cleanDisplay}" — explore our most popular trips below, or ask us on WhatsApp for a custom plan.`,
  };
}
