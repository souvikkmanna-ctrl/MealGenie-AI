/**
 * MealGenie AI — Food Search & Semantic Matching Engine
 * 
 * Production-grade search matching engine modeled after Swiggy & Zomato.
 * Solves:
 * 1. False cross-category contamination (e.g. searching "chicken biryani" MUST NOT return "Chicken Momos" or "Chicken Kathi Roll")
 * 2. Multi-token intent parsing (Entity archetype + protein/dietary modifier + cuisine/cooking style)
 * 3. Typo-tolerant normalization for Indian & international food terms
 * 4. Dynamic query relevance score calculation (100% exact, 95% strong match, etc.)
 */

// 1. CANONICAL DISH ARCHETYPES & KEYWORDS
export const DISH_ARCHETYPES = {
  biryani: {
    name: 'Biryani',
    keywords: ['biryani', 'biriyani', 'briyani', 'birayni', 'birani', 'dum biryani'],
    categoryMatch: ['Biryani'],
    negativeWords: ['roll', 'momo', 'momos', 'burger', 'pizza', 'noodle', 'noodles', 'chowmein', 'pasta', 'sandwich', 'soup']
  },
  momos: {
    name: 'Dimsum & Momos',
    keywords: ['momo', 'momos', 'dimsum', 'dumpling', 'dumplings', 'wonton'],
    categoryMatch: ['Dimsum & Momos'],
    negativeWords: ['biryani', 'pizza', 'burger', 'roll', 'dosa']
  },
  roll: {
    name: 'Rolls & Wraps',
    keywords: ['roll', 'rolls', 'kathi roll', 'wrap', 'wraps', 'frankie', 'shawarma'],
    categoryMatch: ['Rolls & Wraps', 'Wraps'],
    negativeWords: ['biryani', 'momos', 'pizza', 'burger', 'curry']
  },
  burger: {
    name: 'Burgers',
    keywords: ['burger', 'burgers', 'burgar', 'burgr', 'slider', 'sliders'],
    categoryMatch: ['Burgers', 'Fast Food'],
    negativeWords: ['biryani', 'momos', 'roll', 'pizza', 'noodles']
  },
  pizza: {
    name: 'Pizza',
    keywords: ['pizza', 'pizzas', 'pizzza', 'piza', 'calzone'],
    categoryMatch: ['Pizza', 'Fast Food'],
    negativeWords: ['biryani', 'momos', 'burger', 'roll', 'noodles', 'curry']
  },
  noodles: {
    name: 'Noodles',
    keywords: ['noodle', 'noodles', 'noodels', 'chowmein', 'chowmin', 'ramen', 'hakka noodles', 'thukpa'],
    categoryMatch: ['Noodles', 'Chinese'],
    negativeWords: ['biryani', 'pizza', 'burger', 'dosa']
  },
  pasta: {
    name: 'Pasta',
    keywords: ['pasta', 'spaghetti', 'penne', 'macaroni', 'lasagna'],
    categoryMatch: ['Pasta', 'Italian'],
    negativeWords: ['biryani', 'momos', 'dosa']
  },
  curry: {
    name: 'Curry & Gravy',
    keywords: ['curry', 'gravy', 'masala', 'makhani', 'korma', 'rogan josh', 'kadai', 'butter chicken', 'palak', 'dal'],
    categoryMatch: ['Main Course', 'Mains'],
    negativeWords: ['biryani', 'pizza', 'burger', 'momos', 'noodles', 'dosa', 'idli', 'vada', 'uttapam', 'chaat', 'samosa']
  },
  tikka: {
    name: 'Tandoori & Starters',
    keywords: ['tikka', 'tandoori', 'kebab', 'kabab', 'starter', 'starters', 'wings'],
    categoryMatch: ['Starters'],
    negativeWords: ['biryani', 'pizza', 'burger', 'noodles', 'momos']
  },
  dosa: {
    name: 'Dosa & South Indian',
    keywords: ['dosa', 'dosas', 'masala dosa', 'rava dosa', 'mysore masala dosa', 'plain dosa', 'uttapam', 'onion uttapam'],
    categoryMatch: ['South Indian', 'Breakfast', 'Main Course'],
    negativeWords: ['biryani', 'pizza', 'burger', 'momos']
  },
  idli_vada: {
    name: 'Idli & Vada',
    keywords: ['idli', 'idlis', 'vada', 'vadas', 'medu vada'],
    categoryMatch: ['South Indian', 'Breakfast'],
    negativeWords: ['biryani', 'burger']
  },
  sandwich: {
    name: 'Sandwiches',
    keywords: ['sandwich', 'sandwiches', 'toast', 'sub'],
    categoryMatch: ['Sandwiches', 'Fast Food', 'Snacks'],
    negativeWords: ['biryani', 'curry']
  },
  dessert: {
    name: 'Desserts',
    keywords: ['dessert', 'desserts', 'sweet', 'mithai', 'cake', 'brownie', 'ice cream', 'gulab jamun', 'rasgulla', 'halwa', 'kulfi'],
    categoryMatch: ['Desserts'],
    negativeWords: ['biryani', 'chicken', 'mutton', 'burger', 'pizza', 'roll']
  },
  beverage: {
    name: 'Beverages & Shakes',
    keywords: ['beverage', 'shake', 'smoothie', 'lassi', 'coffee', 'tea', 'drink', 'juice', 'cooler'],
    categoryMatch: ['Beverages & Shakes'],
    negativeWords: ['biryani', 'chicken', 'mutton', 'burger', 'pizza']
  },
  salad: {
    name: 'Salads & Healthy Bowls',
    keywords: ['salad', 'salads', 'bowl', 'bowls', 'quinoa', 'healthy'],
    categoryMatch: ['Salads', 'Bowls', 'Healthy'],
    negativeWords: ['biryani', 'pizza', 'burger']
  },
  chaat: {
    name: 'Chaat & Street Food',
    keywords: ['chaat', 'pani puri', 'puchka', 'golgappa', 'bhel', 'papdi', 'kachori', 'samosa'],
    categoryMatch: ['Chaat', 'Street Food', 'Snacks'],
    negativeWords: ['biryani', 'pizza', 'burger']
  },
  rice: {
    name: 'Rice Dishes',
    keywords: ['fried rice', 'jeera rice', 'khichdi', 'pulao', 'steamed rice', 'chawal'],
    categoryMatch: ['Rice'],
    negativeWords: ['biryani', 'burger', 'pizza', 'momos']
  }
};

// 2. PROTEIN & DIETARY MODIFIERS
export const PROTEIN_MODIFIERS = {
  chicken: ['chicken', 'chiken', 'chikn', 'murgh', 'murg'],
  mutton: ['mutton', 'gosht', 'lamb', 'goat'],
  fish: ['fish', 'macher', 'maach', 'prawn', 'prawns', 'shrimp', 'crab', 'seafood'],
  egg: ['egg', 'anda', 'dim'],
  paneer: ['paneer', 'panir', 'panner', 'cottage cheese'],
  veg: ['veg', 'vegetarian', 'sabzi', 'shakahari', 'pure veg'],
  nonveg: ['non-veg', 'nonveg', 'non veg']
};

/**
 * Normalize and spell-check input text
 */
export const normalizeFoodSearchQuery = (rawQuery) => {
  if (!rawQuery || typeof rawQuery !== 'string') return '';
  return rawQuery
    .toLowerCase()
    .replace(/[()[\]{}"'’“”]/g, ' ')
    .replace(/\bbriyani\b/gi, 'biryani')
    .replace(/\bbiriyani\b/gi, 'biryani')
    .replace(/\bbirayni\b/gi, 'biryani')
    .replace(/\bbirani\b/gi, 'biryani')
    .replace(/\bberiyani\b/gi, 'biryani')
    .replace(/\bchiken\b/gi, 'chicken')
    .replace(/\bchikn\b/gi, 'chicken')
    .replace(/\bmurgh\b/gi, 'chicken')
    .replace(/\bmurg\b/gi, 'chicken')
    .replace(/\bpanir\b/gi, 'paneer')
    .replace(/\bpanner\b/gi, 'paneer')
    .replace(/\bpizzza\b/gi, 'pizza')
    .replace(/\bpiza\b/gi, 'pizza')
    .replace(/\bburgar\b/gi, 'burger')
    .replace(/\bburgr\b/gi, 'burger')
    .replace(/\bmomo\b/gi, 'momos')
    .replace(/\bnoodels\b/gi, 'noodles')
    .replace(/\bnoodls\b/gi, 'noodles')
    .replace(/\bchowmin\b/gi, 'noodles')
    .replace(/\bchowmein\b/gi, 'noodles')
    .replace(/\btika\b/gi, 'tikka')
    .replace(/\btanduri\b/gi, 'tandoori')
    .replace(/\bshorshe\b/gi, 'shorshe')
    .replace(/\bkachchi\b/gi, 'kachchi')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Detect the dish archetype requested in the query
 * Uses specificity weighting: longer keywords and specific dish types take precedence over generic cooking styles
 */
export const detectQueryArchetype = (query) => {
  const normalized = normalizeFoodSearchQuery(query);
  const words = normalized.split(/\s+/);

  let bestMatch = null;
  let maxScore = 0;

  for (const [key, archetype] of Object.entries(DISH_ARCHETYPES)) {
    for (const kw of archetype.keywords) {
      const isWordMatch = words.includes(kw);
      const isSubMatch = normalized.includes(kw);
      if (isWordMatch || isSubMatch) {
        // Specificity score based on keyword length
        let score = kw.length;
        // Exact whole-word matches get higher weight
        if (isWordMatch) score += 3;
        // Specific dish types (e.g. dosa, biryani, pizza) get priority over generic categories like curry
        if (key !== 'curry') score += 5;
        if (score > maxScore) {
          maxScore = score;
          bestMatch = { key, ...archetype };
        }
      }
    }
  }
  return bestMatch;
};

/**
 * Detect protein/dietary modifier in query
 */
export const detectQueryProtein = (query) => {
  const normalized = normalizeFoodSearchQuery(query);
  for (const [protein, variations] of Object.entries(PROTEIN_MODIFIERS)) {
    for (const v of variations) {
      const regex = new RegExp(`\\b${v}\\b`, 'i');
      if (regex.test(normalized)) {
        return protein;
      }
    }
  }
  return null;
};

/**
 * Check which archetype a food item belongs to
 */
export const getFoodArchetype = (food) => {
  const nameLower = (food.name || '').toLowerCase();
  const categoryLower = (food.category || '').toLowerCase();
  const tagsLower = (food.tags || []).join(' ').toLowerCase();

  // Biryani check (special priority)
  if (nameLower.includes('biryani') || categoryLower === 'biryani') {
    return 'biryani';
  }
  if (nameLower.includes('momo') || categoryLower.includes('momo') || categoryLower.includes('dimsum')) {
    return 'momos';
  }
  if (nameLower.includes('roll') || nameLower.includes('wrap') || categoryLower.includes('roll') || categoryLower.includes('wrap')) {
    return 'roll';
  }
  if (nameLower.includes('burger') || categoryLower === 'burgers') {
    return 'burger';
  }
  if (nameLower.includes('pizza') || categoryLower === 'pizza') {
    return 'pizza';
  }
  if (nameLower.includes('noodle') || nameLower.includes('chowmein') || categoryLower === 'noodles') {
    return 'noodles';
  }
  if (nameLower.includes('pasta') || categoryLower === 'pasta') {
    return 'pasta';
  }
  if (nameLower.includes('dosa') || nameLower.includes('uttapam') || categoryLower === 'south indian') {
    return 'dosa';
  }
  if (nameLower.includes('idli') || nameLower.includes('vada')) {
    return 'idli_vada';
  }
  if (nameLower.includes('sandwich') || categoryLower === 'sandwiches') {
    return 'sandwich';
  }
  if (categoryLower === 'desserts' || tagsLower.includes('sweet') || nameLower.includes('cake') || nameLower.includes('jamun') || nameLower.includes('brownie')) {
    return 'dessert';
  }
  if (categoryLower.includes('beverage') || nameLower.includes('shake') || nameLower.includes('smoothie') || nameLower.includes('lassi')) {
    return 'beverage';
  }
  if (categoryLower.includes('starter') || nameLower.includes('tikka') || nameLower.includes('kebab') || nameLower.includes('tandoori')) {
    return 'tikka';
  }
  if (categoryLower === 'main course' || categoryLower === 'mains' || nameLower.includes('curry') || nameLower.includes('gravy') || nameLower.includes('masala')) {
    return 'curry';
  }

  return 'other';
};

/**
 * Check food protein / dietary consistency
 */
export const matchesProtein = (food, targetProtein) => {
  if (!targetProtein) return true;

  const foodText = `${food.name} ${food.description || ''} ${(food.ingredients || []).join(' ')} ${(food.tags || []).join(' ')}`.toLowerCase();

  if (targetProtein === 'veg') {
    return food.isVeg === true;
  }
  if (targetProtein === 'nonveg') {
    return food.isVeg === false;
  }
  if (targetProtein === 'chicken') {
    if (food.isVeg) return false;
    return foodText.includes('chicken') || foodText.includes('murgh');
  }
  if (targetProtein === 'mutton') {
    if (food.isVeg) return false;
    return foodText.includes('mutton') || foodText.includes('gosht') || foodText.includes('lamb') || foodText.includes('goat');
  }
  if (targetProtein === 'fish') {
    if (food.isVeg) return false;
    return foodText.includes('fish') || foodText.includes('maach') || foodText.includes('prawn') || foodText.includes('seafood');
  }
  if (targetProtein === 'egg') {
    return foodText.includes('egg') || foodText.includes('anda');
  }
  if (targetProtein === 'paneer') {
    return foodText.includes('paneer') || foodText.includes('cottage cheese');
  }

  return true;
};

/**
 * Primary Search Function: Swiggy/Zomato Smart Food Search Engine
 * 
 * @param {Array} foods - List of all foods
 * @param {string} query - Raw search query from user
 * @param {Object} options - Additional filters (cuisine, category, dietaryType, maxPrice, minRating, spiceFilter)
 * @returns {Array} - Ranked and filtered foods with calculated `matchScore` and `matchReason`
 */
export const searchFoodsCatalog = (foods = [], query = '', options = {}) => {
  if (!Array.isArray(foods) || foods.length === 0) return [];

  const rawQ = (query || '').trim();
  const normalizedQ = normalizeFoodSearchQuery(rawQ);
  const detectedArchetype = detectQueryArchetype(normalizedQ);
  const detectedProtein = detectQueryProtein(normalizedQ);

  const {
    cuisine = 'All',
    category = 'All',
    tag = '',
    dietaryType = 'all', // all | veg | non-veg
    maxPrice = 9999,
    minRating = 0,
    spiceFilter = 'all',
    sortBy = 'relevance' // relevance | popular | aimatch | price-asc | price-desc | rating | delivery
  } = options;

  // Split query into tokens, removing common stop words
  const stopWords = new Set(['in', 'and', 'with', 'the', 'of', 'for', 'a', 'an', 'near', 'me', 'order', 'best', 'top', 'online']);
  const queryTokens = normalizedQ
    .split(/\s+/)
    .filter(t => t.length > 1 && !stopWords.has(t));

  const results = [];

  for (const food of foods) {
    // ── BASE FILTERS ──
    // Dietary Filter
    if (dietaryType === 'veg' && !food.isVeg) continue;
    if (dietaryType === 'non-veg' && food.isVeg) continue;

    // Price & Rating
    if (food.price > maxPrice) continue;
    if (food.rating < minRating) continue;

    // Spice Level
    if (spiceFilter !== 'all' && food.spiceLevel !== parseInt(spiceFilter)) continue;

    // Manual Cuisine Filter
    if (cuisine !== 'All' && food.cuisine !== cuisine) continue;

    // Manual Category Filter (only apply if explicitly selected and query didn't override it)
    if (category !== 'All' && food.category !== category) {
      // If user typed a query, category filter must be respected unless query matches
      continue;
    }

    // Tag Filter
    if (tag && !food.tags?.some(t => t.toLowerCase() === tag.toLowerCase())) continue;

    // ── SEARCH QUERY MATCHING ──
    let matchScore = 0;
    let matchReason = '';

    if (!normalizedQ) {
      // No search query: keep item, score based on AI match or popularity
      matchScore = food.aiMatchScore || 90;
      results.push({ ...food, calculatedMatchScore: matchScore, matchReason: 'Recommended' });
      continue;
    }

    const foodNameLower = food.name.toLowerCase();
    const foodNormalizedName = normalizeFoodSearchQuery(food.name);
    const foodArchetype = getFoodArchetype(food);
    const foodDesc = (food.description || '').toLowerCase();
    const foodIngredients = (food.ingredients || []).join(' ').toLowerCase();
    const foodTags = (food.tags || []).join(' ').toLowerCase();
    const foodKitchen = (food.cloudKitchen || '').toLowerCase();

    // ── RULE 1: STRICT ARCHETYPE ENFORCEMENT ──
    // If the query asks for "biryani", DO NOT show "Chicken Kathi Roll" or "Chicken Momos"!
    if (detectedArchetype) {
      const isArchetypeMatch =
        foodArchetype === detectedArchetype.key ||
        foodNormalizedName.includes(detectedArchetype.key) ||
        (food.category && detectedArchetype.categoryMatch.includes(food.category)) ||
        detectedArchetype.keywords.some(kw => foodNormalizedName.includes(kw));

      // Negative check: If food contains incompatible archetype words
      const isNegativeMatch = detectedArchetype.negativeWords.some(neg => {
        // e.g. for biryani, reject items whose name contains 'roll', 'momo', 'burger', etc.
        return foodNormalizedName.includes(neg) && !foodNormalizedName.includes(detectedArchetype.key);
      });

      if (!isArchetypeMatch || isNegativeMatch) {
        // Strictly skip this item!
        continue;
      }
    }

    // ── RULE 2: PROTEIN / DIETARY MODIFIER ENFORCEMENT ──
    if (detectedProtein) {
      const matchesTargetProtein = matchesProtein(food, detectedProtein);
      if (!matchesTargetProtein) {
        continue;
      }
    }

    // ── RULE 3: RELEVANCE SCORING ──
    // 3a. Exact dish name match
    if (foodNormalizedName === normalizedQ) {
      matchScore = 100;
      matchReason = 'Exact Dish Match';
    }
    // 3b. Name starts with or ends with full query (e.g. "Chicken Biryani" matching "chicken biryani")
    else if (foodNormalizedName.includes(normalizedQ)) {
      matchScore = 99;
      matchReason = 'Direct Dish Match';
    }
    // 3c. All tokens in food name
    else if (queryTokens.every(tok => foodNormalizedName.includes(tok))) {
      matchScore = 98;
      matchReason = 'High Name Relevance';
    }
    // 3d. Archetype match + protein match in name
    else if (detectedArchetype && detectedProtein && foodArchetype === detectedArchetype.key && matchesProtein(food, detectedProtein)) {
      matchScore = 95;
      matchReason = 'Dish & Style Match';
    }
    // 3e. Archetype match alone (e.g. searching "biryani", this is Mutton Biryani or Veg Biryani)
    else if (detectedArchetype && foodArchetype === detectedArchetype.key) {
      // If user specified a protein ("chicken") and this is not chicken, it was already filtered in Rule 2
      matchScore = 92;
      matchReason = 'Variety Match';
    }
    // 3f. Generic multi-token match (all tokens must exist in searchable text)
    else {
      const searchableAll = `${foodNormalizedName} ${foodDesc} ${foodIngredients} ${foodTags} ${food.cuisine || ''} ${foodKitchen}`.toLowerCase();
      const allTokensPresent = queryTokens.every(tok => searchableAll.includes(tok));

      if (allTokensPresent) {
        matchScore = 88;
        matchReason = 'Ingredient & Flavor Match';
      } else {
        // Did not match all tokens and no archetype match -> REJECT
        continue;
      }
    }

    results.push({
      ...food,
      calculatedMatchScore: matchScore,
      matchReason
    });
  }

  // ── SORTING ──
  return results.sort((a, b) => {
    // Exact or direct search query matches always bubble to the absolute top
    if (normalizedQ) {
      const aExact = (a.calculatedMatchScore || 0);
      const bExact = (b.calculatedMatchScore || 0);
      if (aExact !== bExact) return bExact - aExact;
    }

    if (sortBy === 'aimatch') return (b.calculatedMatchScore || b.aiMatchScore || 0) - (a.calculatedMatchScore || a.aiMatchScore || 0);
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'delivery') return parseInt(a.deliveryTime) - parseInt(b.deliveryTime);
    return (b.reviewsCount || 0) - (a.reviewsCount || 0); // Most Popular
  });
};
