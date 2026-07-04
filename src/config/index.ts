export const CONFIG = {
  TIMEOUTS: {
    SERPER: 10000,      // 10 seconds
    OPENROUTER: 30000,  // 30 seconds
    CRAWLER: 15000,     // 15 seconds
  },
  CRAWLER: {
    MAX_PAGES: 10,
    MAX_AI_CONTEXT_KB: 15, // Keep top 15KB of cleaned text
    SCORING: {
      PATH_WEIGHTS: {
        'solutions': 10,
        'products': 10,
        'enterprise': 9,
        'platform': 9,
        'industries': 8,
        'about': 8,
        'features': 8,
        'customers': 7,
        'pricing': 7,
        'contact': 6,
        'blog': -5,
        'careers': -10,
        'privacy': -20,
      } as Record<string, number>,
      ANCHOR_WEIGHTS: {
        'solutions': 10,
        'products': 10,
        'enterprise': 9,
        'platform': 9,
        'industries': 8,
        'about': 8,
        'features': 8,
        'customers': 7,
        'pricing': 7,
        'contact': 6,
        'blog': -5,
        'careers': -10,
        'privacy': -20,
      } as Record<string, number>,
    },
  },
  AI: {
    DEFAULT_MODEL: 'google/gemini-2.5-flash',
  },
};
