// Five original MealGenie AI delivery partners
export const DELIVERY_PARTNERS = [
  {
    id: 'drv-sujay',
    name: 'Sujay Bhunia',
    phone: '+917384424220',
    displayPhone: '+91 73844 24220',
    rating: 5.0,
    vehicleNumber: 'WB-34-BZ-5521',
    zone: 'Koramangala / Salt Lake Hub',
    basePay: 45,
    photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'drv-souvik',
    name: 'Souvik Manna',
    phone: '+918617021429',
    displayPhone: '+91 86170 21429',
    rating: 4.9,
    vehicleNumber: 'WB-26-AK-1042',
    zone: 'Indiranagar / Park Street Hub',
    basePay: 45,
    photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'drv-kaju',
    name: 'Kaju',
    phone: '+917001948107',
    displayPhone: '+91 70019 48107',
    rating: 4.9,
    vehicleNumber: 'WB-34-KJ-1003',
    zone: 'Zone 3 Hub',
    basePay: 45,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'drv-laxmi',
    name: 'Laxmi',
    phone: '+917719259908',
    displayPhone: '+91 77192 59908',
    rating: 4.9,
    vehicleNumber: 'WB-34-LX-1004',
    zone: 'Zone 4 Hub',
    basePay: 45,
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
  },
  {
    id: 'drv-sekhar',
    name: 'Sekhar Bag',
    phone: '+917407736228',
    displayPhone: '+91 74077 36228',
    rating: 4.9,
    vehicleNumber: 'WB-34-SK-1005',
    zone: 'Zone 5 Hub',
    basePay: 45,
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'
  }
];

export const normalizeIndianPhone = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
};

export const findPartnerById = (partnerId) =>
  DELIVERY_PARTNERS.find(p => p.id === partnerId) || null;

export const findPartnerByPhone = (db, rawPhone) => {
  ensurePartnersInDB(db);
  const target10 = normalizeIndianPhone(rawPhone);
  if (target10.length !== 10) return null;
  return db.partners.find(p => normalizeIndianPhone(p.phone) === target10) || null;
};

/**
 * Ensures db.partners contains all 5 original partners with persistent
 * isActive (admin control) and isOnline (partner availability) state.
 */
export const ensurePartnersInDB = (db) => {
  if (!Array.isArray(db.partners)) {
    db.partners = [];
  }

  let changed = false;
  for (const seed of DELIVERY_PARTNERS) {
    const existing = db.partners.find(p => p.id === seed.id);
    if (!existing) {
      db.partners.push({
        ...seed,
        isActive: true,
        isOnline: true,
        currentLocation: null,
        lastSeenAt: new Date().toISOString()
      });
      changed = true;
    } else {
      // Keep canonical details up to date while preserving operational toggles
      if (
        existing.name !== seed.name ||
        existing.phone !== seed.phone ||
        existing.displayPhone !== seed.displayPhone ||
        existing.vehicleNumber !== seed.vehicleNumber
      ) {
        existing.name = seed.name;
        existing.phone = seed.phone;
        existing.displayPhone = seed.displayPhone;
        existing.vehicleNumber = seed.vehicleNumber;
        existing.zone = seed.zone;
        existing.photo = seed.photo;
        changed = true;
      }
      if (typeof existing.isActive !== 'boolean') {
        existing.isActive = true;
        changed = true;
      }
      if (typeof existing.isOnline !== 'boolean') {
        existing.isOnline = true;
        changed = true;
      }
      if (!existing.basePay) {
        existing.basePay = seed.basePay;
        changed = true;
      }
    }
  }

  return changed;
};

export const getPartnersFromDB = (db) => {
  ensurePartnersInDB(db);
  return db.partners;
};

export const findPartnerInDB = (db, partnerId) => {
  ensurePartnersInDB(db);
  return db.partners.find(p => p.id === partnerId) || null;
};
