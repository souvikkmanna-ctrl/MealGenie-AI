import { CLOUD_KITCHENS } from '../../my project/src/data/kitchensData.js';
import { FOODS_DATA } from '../../my project/src/data/foodsData.js';

/**
 * Ensures db.kitchens and db.foods are seeded with the canonical MealGenie catalog
 * on first run, while preserving any additions, edits, or deletions made via Admin.
 */
export const ensureCatalogInDB = (db) => {
  let changed = false;

  if (!Array.isArray(db.kitchens) || db.kitchens.length === 0) {
    db.kitchens = CLOUD_KITCHENS.map(k => ({ ...k }));
    changed = true;
  }

  if (!db.catalogBootstrapped) {
    const existingFoods = Array.isArray(db.foods) ? db.foods : [];
    const byId = new Map(existingFoods.map(f => [f.id, f]));

    // Ensure all canonical catalog foods exist (using canonical kitchenId where needed)
    for (const item of FOODS_DATA) {
      if (!byId.has(item.id)) {
        byId.set(item.id, { ...item, isAvailable: item.isAvailable !== false });
      } else {
        const cur = byId.get(item.id);
        // Align legacy kitchenIds if they are not in CLOUD_KITCHENS
        const knownKitchenIds = new Set(db.kitchens.map(k => k.id));
        if (!knownKitchenIds.has(cur.kitchenId) && knownKitchenIds.has(item.kitchenId)) {
          byId.set(item.id, { ...cur, kitchenId: item.kitchenId, isAvailable: cur.isAvailable !== false });
        }
      }
    }

    db.foods = Array.from(byId.values());
    db.catalogBootstrapped = true;
    changed = true;
  }

  return changed;
};
