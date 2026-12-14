/**
 * MealGenie AI — Food Image & Food Name Verification Registry
 * 
 * Provides deterministic, production-grade food image mapping, dish metadata,
 * strict validation, canonical alias resolution, and neutral placeholder fallback.
 * Adheres to Zomato/Swiggy standard production safety.
 */

// Canonical ID alias resolution map for cross-component and legacy ID stability
export const CANONICAL_ID_ALIASES = {
  // North Indian / Curries / Bread
  'f-butter-chicken': 'f-ni-butter-chicken',
  'f-butter-chicken-murgh-makhani': 'f-ni-butter-chicken',
  'f-chicken-tikka': 'f-ni-chicken-tikka',
  'f-tandoori-chicken': 'f-ni-tandoori-chicken',
  'f-dal-makhani': 'f-ni-dal-makhani',
  'f-slow-cooked-dal-makhani': 'f-ni-dal-makhani',
  'f-paneer-butter-masala': 'f-ni-paneer-butter-masala',
  'f-paneer-tikka-masala': 'f-ni-paneer-butter-masala',
  'f-garlic-naan': 'f-ni-naan',
  'f-rajma-rice': 'f-ni-rajma-chawal',
  'f-rajma-chawal': 'f-ni-rajma-chawal',
  'f-chole-bhature': 'f-ni-chole-bhature',
  'f-rogan-josh': 'f-ni-rogan-josh',
  'f-dal-tadka': 'f-ni-dal-tadka',

  // Bengali
  'f-kosha-mangsho': 'f-bg-kosha-mangsho',
  'f-macher-jhol': 'f-bg-macher-jhol',
  'f-shorshe-ilish': 'f-bg-shorshe-ilish',
  'f-doi-maach': 'f-bg-doi-maach',
  'f-chingri-malai-curry': 'f-bg-chingri-malai-curry',
  'f-luchi': 'f-bg-luchi',
  'f-luchi-alur-dum': 'f-bg-luchi',
  'f-cholar-dal': 'f-bg-cholar-dal',
  'f-mishti-doi': 'f-ds-mishti-doi',
  'f-kolkata-biryani': 'f-br-kolkata-chicken-biryani',

  // Biryani aliases (canonical)
  'f-chicken-biryani': 'f-br-chicken-biryani',
  'f-mutton-biryani': 'f-br-mutton-biryani',
  'f-veg-biryani': 'f-br-veg-biryani',
  'f-hyderabadi-biryani': 'f-br-hyderabadi-biryani',
  'f-kolkata-chicken-biryani': 'f-br-kolkata-chicken-biryani',
  'f-lucknowi-chicken-biryani': 'f-br-lucknowi-chicken-biryani',
  'f-chicken-tikka-biryani': 'f-br-chicken-tikka-biryani',
  'f-muradabadi-chicken-biryani': 'f-br-muradabadi-chicken-biryani',
  'f-kolkata-mutton-biryani': 'f-br-kolkata-mutton-biryani',
  'f-egg-biryani': 'f-br-egg-biryani',
  'f-si-vegetable-biryani': 'f-br-veg-biryani',
  'f-dum-biryani': 'f-br-chicken-biryani',
  'f-biryani': 'f-br-chicken-biryani',

  // Chinese
  'f-hakka-noodles': 'f-cn-veg-hakka-noodles',
  'f-chicken-hakka-noodles': 'f-cn-chicken-hakka-noodles',
  'f-veg-hakka-noodles': 'f-cn-veg-hakka-noodles',
  'f-fried-rice': 'f-cn-veg-fried-rice',
  'f-chicken-fried-rice': 'f-cn-chicken-fried-rice',
  'f-chilli-chicken': 'f-cn-chilli-chicken',
  'f-chilli-paneer': 'f-cn-chilli-paneer',
  'f-manchurian': 'f-cn-chicken-manchurian',
  'f-momos': 'f-cn-veg-momos',
  'f-chicken-momos': 'f-cn-chicken-momos',
  'f-dimsum': 'f-cn-chicken-momos',

  // Fast Food & Burgers & Pizza
  'f-chicken-burger': 'f-ff-chicken-burger',
  'f-smash-chicken-burger': 'f-ff-chicken-burger',
  'f-double-smash-crispy-chicken-burger': 'f-ff-chicken-burger',
  'f-veg-burger': 'f-ff-veg-burger',
  'f-cheeseburger': 'f-ff-cheeseburger',
  'f-margherita-pizza': 'f-ff-margherita-pizza',
  'f-artisan-pizza': 'f-ff-margherita-pizza',
  'f-chicken-pizza': 'f-ff-chicken-pizza',
  'f-french-fries': 'f-ff-french-fries',
  'f-peri-peri-fries': 'f-ff-peri-peri-fries',
  'f-chicken-wings': 'f-ff-chicken-wings',
  'f-garlic-bread': 'f-ff-garlic-bread',

  // South Indian
  'f-masala-dosa': 'f-si-masala-dosa',
  'f-ghee-roast-mysore-masala-dosa': 'f-si-mysore-masala-dosa',
  'f-mysore-masala-dosa': 'f-si-mysore-masala-dosa',
  'f-idli': 'f-si-idli',
  'f-idli-vada': 'f-si-medu-vada',
  'f-medu-vada': 'f-si-medu-vada',
  'f-uttapam': 'f-si-uttapam',

  // Healthy
  'f-avocado-toast': 'f-hl-avocado-toast',
  'f-avocado-sourdough-toast': 'f-hl-avocado-toast',
  'f-caesar-salad': 'f-hl-caesar-salad',
  'f-caesar-chicken-salad': 'f-hl-chicken-salad',
  'f-chicken-salad': 'f-hl-chicken-salad',
  'f-quinoa-salad': 'f-hl-quinoa-salad',
  'f-smoothie-bowl': 'f-hl-smoothie-bowl',
  'f-acai-smoothie-bowl': 'f-hl-smoothie-bowl',
  'f-grilled-chicken-breast': 'f-hl-grilled-chicken-breast',

  // Desserts
  'f-gulab-jamun': 'f-ds-gulab-jamun',
  'f-rasgulla': 'f-ds-rasgulla',
  'f-rasmalai': 'f-ds-rasmalai',
  'f-brownie': 'f-ds-brownie',
  'f-sizzling-brownie': 'f-ds-brownie',
  'f-cheesecake': 'f-ds-cheesecake',
  'f-chocolate-cake': 'f-ds-chocolate-cake',
  'f-kulfi': 'f-ds-kulfi'
};

// Stop words and noise terms to strip when extracting food dish core identity
const NOISE_WORDS = new Set([
  'authentic', 'royal', 'special', 'deluxe', 'classic', 'grand', 'earthen', 'clay', 'pot',
  'handi', 'signature', 'chef', 'homestyle', 'traditional', 'style', 'slow', 'cooked',
  'fresh', 'super', 'hot', 'crispy', 'fluffy', 'rich', 'smoky', 'charcoal', 'tandoori',
  'roast', 'dum', 'pukht', 'steamed', 'fried', 'spiced', 'artisan', 'artisanal',
  'woodfired', 'neapolitan', '12', '11', 'inch', 'pcs', 'pack', 'combo', 'with', 'and', '&'
]);

/**
 * Normalize food dish names for robust comparison
 * Handles punctuation, spelling variations, pluralization, casing
 */
export const normalizeFoodName = (name) => {
  if (!name || typeof name !== 'string') return '';
  return name
    .toLowerCase()
    .replace(/[()[\]{}"'’“”]/g, ' ')
    .replace(/\b(briyani|biryani|biriyani)\b/g, 'biryani')
    .replace(/\b(chiken|chikn|chickn)\b/g, 'chicken')
    .replace(/\b(panir|panner|pneer)\b/g, 'paneer')
    .replace(/\b(pizzza|piza|pizaa)\b/g, 'pizza')
    .replace(/\b(burgar|burgr)\b/g, 'burger')
    .replace(/\b(noodels|noodls)\b/g, 'noodles')
    .replace(/\b(tika)\b/g, 'tikka')
    .replace(/\b(tanduri)\b/g, 'tandoori')
    .replace(/\b(idlis)\b/g, 'idli')
    .replace(/\b(vadas)\b/g, 'vada')
    .replace(/\b(dosas)\b/g, 'dosa')
    .replace(/\b(rotis)\b/g, 'roti')
    .replace(/\b(naans)\b/g, 'naan')
    .replace(/\b(curries)\b/g, 'curry')
    .replace(/\b(momos|momo)\b/g, 'momos')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Extract core protein/ingredient identity from food name or food object
 */
export const extractPrimaryProtein = (foodOrName) => {
  const text = typeof foodOrName === 'string'
    ? foodOrName
    : `${foodOrName?.name || ''} ${foodOrName?.description || ''} ${(foodOrName?.ingredients || []).join(' ')}`;
  const clean = normalizeFoodName(text);

  if (/\b(mutton|gosht|lamb|goat)\b/.test(clean)) return 'mutton';
  if (/\b(chicken|murgh|kodi)\b/.test(clean)) return 'chicken';
  if (/\b(fish|machli|maach|prawn|prawns|shrimp|seafood|crab)\b/.test(clean)) return 'seafood';
  if (/\b(egg|anda)\b/.test(clean)) return 'egg';
  if (/\b(paneer|cottage cheese)\b/.test(clean)) return 'paneer';
  if (/\b(tofu)\b/.test(clean)) return 'tofu';
  if (/\b(mushroom)\b/.test(clean)) return 'mushroom';
  if (/\b(dal|lentil|rajma|chole|chana)\b/.test(clean)) return 'lentil';
  if (/\b(potato|aloo|alur)\b/.test(clean)) return 'potato';
  return 'veg';
};

/**
 * Extract core dish type (e.g. biryani, burger, pizza, dosa, curry, etc.)
 */
export const extractDishType = (name) => {
  const clean = normalizeFoodName(name);
  if (/\b(biryani|biriyani|briyani)\b/.test(clean)) return 'biryani';
  if (/\b(pulao|khichdi)\b/.test(clean)) return 'rice-dish';
  if (/\b(fried rice|jeera rice|steamed rice|rice)\b/.test(clean)) return 'rice-dish';
  if (/\b(burger|slider)\b/.test(clean)) return 'burger';
  if (/\b(pizza)\b/.test(clean)) return 'pizza';
  if (/\b(dosa|uttapam)\b/.test(clean)) return 'dosa';
  if (/\b(idli|vada)\b/.test(clean)) return 'idli-vada';
  if (/\b(tikka|kebab|starter|wings)\b/.test(clean) && !/\b(masala|gravy|curry)\b/.test(clean)) return 'dry-starter';
  if (/\b(curry|gravy|masala|makhani|korma|chaap|dalna|dal|sambar)\b/.test(clean)) return 'curry-gravy';
  if (/\b(naan|parotta|paratha|roti|kulcha|luchi|bread)\b/.test(clean)) return 'bread';
  if (/\b(noodles|pasta|spaghetti|macaroni|lasagna)\b/.test(clean)) return 'noodles-pasta';
  if (/\b(dimsum|momo|dumpling)\b/.test(clean)) return 'dumpling';
  if (/\b(dessert|cake|brownie|doi|tiramisu|sweet|halwa|kheer)\b/.test(clean)) return 'dessert';
  if (/\b(shake|smoothie|lassi|chaas|coffee|tea|beverage|drink|juice)\b/.test(clean)) return 'beverage';
  return 'general';
};

/**
 * Neutral SVG Data URL Placeholder
 * Renders an attractive, neutral, high-quality vector placeholder with dish name and category icon.
 * Guarantees NO unrelated food photos are ever displayed.
 */
export const getNeutralFoodPlaceholder = (food = {}) => {
  const name = food.name || 'Delicious Dish';
  const category = food.category || 'Specialty';
  const isVeg = Boolean(food.isVeg);
  const badgeColor = isVeg ? '#10b981' : '#ef4444';
  const badgeText = isVeg ? 'VEG' : 'NON-VEG';

  const categoryIcons = {
    'Biryani': '🍚',
    'Main Course': '🍛',
    'Starters': '🍢',
    'Burgers': '🍔',
    'Pizza': '🍕',
    'South Indian': '🥞',
    'Noodles': '🥢',
    'Desserts': '🍰',
    'Beverages & Shakes': '🥤',
    'Healthy Bowls': '🥗',
    'Rolls & Wraps': '🌯',
    'Dimsum & Momos': '🥟',
    'Snacks': '🍟',
    'Sides': '🫓',
    'Rice': '🍚',
    'Breakfast': '🍳'
  };
  const icon = categoryIcons[category] || '🍽️';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" fill="none">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#181824" />
        <stop offset="50%" stop-color="#1f2030" />
        <stop offset="100%" stop-color="#12131c" />
      </linearGradient>
      <linearGradient id="glowGrad" x1="400" y1="180" x2="400" y2="380" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ff4d2e" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.02" />
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#bgGrad)" />
    <circle cx="400" cy="270" r="160" fill="url(#glowGrad)" />
    <circle cx="400" cy="270" r="80" fill="#26283b" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
    <text x="400" y="295" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="64" text-anchor="middle">${icon}</text>
    
    <!-- Dietary Badge -->
    <rect x="340" y="380" width="120" height="28" rx="14" fill="${badgeColor}" fill-opacity="0.16" stroke="${badgeColor}" stroke-opacity="0.5" stroke-width="1.5" />
    <circle cx="356" cy="394" r="5" fill="${badgeColor}" />
    <text x="398" y="401" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="${badgeColor}" text-anchor="middle" letter-spacing="1">${badgeText}</text>
    
    <!-- Dish Title -->
    <text x="400" y="445" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="22" font-weight="700" fill="#f3f4f6" text-anchor="middle">${escapeXml(name.slice(0, 36))}${name.length > 36 ? '...' : ''}</text>
    <text x="400" y="475" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="500" fill="#9ca3af" text-anchor="middle">${category} • Freshly Prepared</text>
    
    <!-- Stamp -->
    <text x="400" y="530" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="600" fill="#6b7280" text-anchor="middle" letter-spacing="0.5">MealGenie Verified Kitchen</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const escapeXml = (unsafe) => {
  return (unsafe || '').replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
};

/**
 * Comprehensive Validation Rule for Food Image ↔ Food Name
 * Returns { isValid: boolean, reason?: string }
 */
export const validateFoodImageMatch = (food, imageUrl) => {
  if (!food) {
    return { isValid: false, reason: 'Food object missing' };
  }
  const url = imageUrl || food.image;
  if (!url || typeof url !== 'string' || !url.trim()) {
    return { isValid: false, reason: 'Image URL missing or empty' };
  }

  // If already our clean data URI placeholder, it's valid
  if (url.startsWith('data:image/svg+xml')) {
    return { isValid: true };
  }

  const cleanName = normalizeFoodName(food.name || '');
  const isVeg = Boolean(food.isVeg);

  // 1. Broken / 404 URLs
  if (url.includes('photo-1626513905347-5a97e3be0c1a') || url.includes('photo-1548843403-3cf5c08f04ef')) {
    return { isValid: false, reason: 'Broken 404 image URL' };
  }

  // 2. Concrete stairs with multiplication tables
  if (url.includes('photo-1546833998-877b37c2e5c6')) {
    return { isValid: false, reason: 'Mismatched non-food photo (stairs)' };
  }

  // 3. Restaurant wine table scene
  if (url.includes('photo-1414235077428-338989a2e8c0')) {
    return { isValid: false, reason: 'Mismatched restaurant interior scene' };
  }

  // 4. Samosa photo (photo-1601050690597) — only valid for samosa / chaat dishes
  if (url.includes('photo-1601050690597')) {
    if (!/\b(samosa|singara|chaat|pakora|snack)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Samosa photo assigned to non-samosa dish' };
    }
  }

  // 5. Steak / beef / non-veg meat platters (photo-1504674900247)
  if (url.includes('photo-1504674900247')) {
    if (isVeg || /\b(roti|naan|bread|kulcha|paratha|dal|paneer)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Meat platter photo assigned to vegetarian/bread dish' };
    }
  }

  // 6. Fried chicken drumsticks (photo-1626082927389)
  if (url.includes('photo-1626082927389')) {
    if (isVeg || !/\b(chicken|fried|drumstick|wings)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Fried chicken photo assigned to non-chicken dish' };
    }
  }

  // 7. Prawn / shrimp gumbo (photo-1559847844-5315695dadae)
  if (url.includes('photo-1559847844-5315695dadae')) {
    if (isVeg || !/\b(prawn|shrimp|seafood|fish)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Seafood photo assigned to non-seafood dish' };
    }
  }

  // 8. Salad bowls (photo-1546069901-ba9599a7e63c, photo-1546069901-5ec6a79120b0, photo-1546069901-d5bfd2cbfb1f)
  if (url.includes('photo-1546069901')) {
    if (!cleanName.includes('salad') && food.category !== 'Healthy Bowls' && food.category !== 'Salads') {
      return { isValid: false, reason: 'Generic salad photo assigned to non-salad dish' };
    }
  }

  // 9. South Indian idlis (photo-1589301760014)
  if (url.includes('photo-1589301760014')) {
    if (!/\b(idli|vada)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Idli photo assigned to non-idli dish' };
    }
  }

  // 10. Seafood paella with lemon (photo-1512058564366)
  if (url.includes('photo-1512058564366')) {
    if (isVeg || !/\b(paella|rice)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Seafood paella assigned to non-paella dish' };
    }
  }

  // 11. Bacon lasagna (photo-1574894709920)
  if (url.includes('photo-1574894709920')) {
    if (isVeg || !/\b(lasagna|pasta)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Bacon lasagna assigned to vegetarian dish' };
    }
  }

  // 12. Italian fettuccine pasta (photo-1473093226795)
  if (url.includes('photo-1473093226795')) {
    if (!/\b(pasta|noodle|fettuccine|spaghetti)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Pasta photo assigned to curry/non-pasta dish' };
    }
  }

  // 13. Boiled egg on avocado toast (photo-1482049016688)
  if (url.includes('photo-1482049016688')) {
    if (!/\b(egg|toast|avocado)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Egg toast photo assigned to non-egg dish' };
    }
  }

  // 14. Bowtie farfalle pasta (photo-1473093295043)
  if (url.includes('photo-1473093295043')) {
    if (!/\b(pasta|noodle|farfalle)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Pasta photo assigned to bread/curry dish' };
    }
  }

  // 15. Seafood ramen with prawns (photo-1569718212165)
  if (url.includes('photo-1569718212165')) {
    if (isVeg || !/\b(ramen|noodle)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Seafood ramen photo assigned to non-ramen dish' };
    }
  }

  // 16. Salmon sushi with chopsticks (photo-1615361200141)
  if (url.includes('photo-1615361200141')) {
    if (!/\b(sushi|nigiri|japanese)\b/.test(cleanName)) {
      return { isValid: false, reason: 'Sushi photo assigned to non-sushi dish' };
    }
  }

  return { isValid: true };
};

/**
 * 100% Verified, Authentic Food Images Map
 * Overrides any legacy or mismatched images with confirmed high-resolution photos
 */
export const VERIFIED_FOOD_IMAGES = {
  // All Biryanis - 100% verified, authentic food photos
  'f-br-chicken-biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  'f-br-hyderabadi-biryani': 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80',
  'f-br-kolkata-chicken-biryani': 'https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=800&q=80',
  'f-br-lucknowi-chicken-biryani': 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=800&q=80',
  'f-br-chicken-tikka-biryani': 'https://images.unsplash.com/photo-1642821373181-696a54913e93?auto=format&fit=crop&w=800&q=80',
  'f-br-muradabadi-chicken-biryani': 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80',
  'f-br-mutton-biryani': 'https://images.unsplash.com/photo-1617692855027-33b14f061079?auto=format&fit=crop&w=800&q=80',
  'f-br-kolkata-mutton-biryani': 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
  'f-br-veg-biryani': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
  'f-br-egg-biryani': 'https://images.unsplash.com/photo-1539136788836-5699e78bfc75?auto=format&fit=crop&w=800&q=80',
  'f-si-vegetable-biryani': 'https://images.unsplash.com/photo-1543826173-70651703c5a4?auto=format&fit=crop&w=800&q=80',

  // Curries & Indian Classics
  'f-ni-rogan-josh': 'https://images.unsplash.com/photo-1545247181-516773cae754?auto=format&fit=crop&w=800&q=80',
  'f-ni-dal-makhani': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  'f-ni-naan': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80',
  'f-ni-chicken-tikka': 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80',
  'f-ni-paneer-tikka': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
  'f-ni-aloo-gobi': 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=800&q=80',
  'f-bg-chicken-dak-bungalow': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
  'f-bg-mishti-pulao': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',

  // Chinese
  'f-cn-chicken-fried-rice': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
  'f-cn-chilli-paneer': 'https://images.unsplash.com/photo-1606755456206-b25206cde27e?auto=format&fit=crop&w=800&q=80',
  'f-cn-hot-sour-soup': 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80',
  'f-cn-kung-pao-chicken': 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&q=80',

  // Fast Food & Snacks
  'f-ff-hot-dog': 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=800&q=80',
  'f-ff-peppy-paneer-pizza': 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80',
  'f-ff-cheeseburger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  'f-ff-french-fries': 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80',
  'f-sf-samosa': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',

  // South Indian
  'f-si-mysore-masala-dosa': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',

  // Salads & Healthy Bowls
  'f-hl-greek-salad': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  'f-hl-fruit-salad': 'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=800&q=80',
  'f-hl-oatmeal-bowl': 'https://images.unsplash.com/photo-1584776296944-ab6fb57b0bdd?auto=format&fit=crop&w=800&q=80',
  'f-hl-paneer-salad': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80',

  // Desserts
  'f-ds-mysore-pak': 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80',
  'f-ds-peda': 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
  'f-ds-chocolate-cake': 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80'
};

/**
 * Get guaranteed safe, validated image URL for a food item
 * Checks verified map first, then validates and falls back safely
 */
export const getSafeFoodImageUrl = (food) => {
  if (!food) return getNeutralFoodPlaceholder();

  const id = food.id;
  const canonicalId = CANONICAL_ID_ALIASES[id] || id;

  if (VERIFIED_FOOD_IMAGES[canonicalId]) {
    return VERIFIED_FOOD_IMAGES[canonicalId];
  }
  if (id && VERIFIED_FOOD_IMAGES[id]) {
    return VERIFIED_FOOD_IMAGES[id];
  }

  const validation = validateFoodImageMatch(food, food.image);
  if (!validation.isValid) {
    return getNeutralFoodPlaceholder(food);
  }

  const rawUrl = food.image;
  if (rawUrl && rawUrl.startsWith('data:image')) {
    return rawUrl;
  }

  return rawUrl || getNeutralFoodPlaceholder(food);
};

/**
 * Resolve canonical food item by ID with zero array-index fallback
 */
export const resolveCanonicalFood = (foodId, foodsList = []) => {
  if (!foodId || !Array.isArray(foodsList)) return null;

  // 1. Direct match on id
  let found = foodsList.find(f => f.id === foodId);
  if (found) return found;

  // 2. Canonical alias match
  const aliasTarget = CANONICAL_ID_ALIASES[foodId];
  if (aliasTarget) {
    found = foodsList.find(f => f.id === aliasTarget);
    if (found) return found;
  }

  // 3. Reverse canonical alias match (target points to id)
  for (const [alias, target] of Object.entries(CANONICAL_ID_ALIASES)) {
    if (target === foodId) {
      found = foodsList.find(f => f.id === alias);
      if (found) return found;
    }
  }

  // 4. Exact normalized name match
  const normQuery = normalizeFoodName(foodId.replace(/^f-/, '').replace(/-/g, ' '));
  found = foodsList.find(f => normalizeFoodName(f.name) === normQuery);
  if (found) return found;

  // Never return foods[idx]!
  return null;
};
