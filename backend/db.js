import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'mealgenie_db.json');

// Default initial state
const getInitialData = () => {
  const salt = bcrypt.genSaltSync(10);
  const defaultPasswordHash = bcrypt.hashSync('mealgenie123', salt);

  return {
    users: [
      {
        id: 'usr-default-alex',
        name: 'Alex Roy',
        email: 'alex.roy@mealgenie.ai',
        phone: '+91 98765 43210',
        password: defaultPasswordHash,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        createdAt: new Date().toISOString()
      }
    ],
    addresses: [
      {
        id: 'addr-1',
        userId: 'usr-default-alex',
        tag: 'Home',
        addressLine: 'Flat 402, Quantum Towers, 80 Feet Road, Koramangala 4th Block, Bengaluru, 560034',
        isDefault: true
      },
      {
        id: 'addr-2',
        userId: 'usr-default-alex',
        tag: 'Work',
        addressLine: 'Level 5, AI Tech Hub, Outer Ring Road, Bellandur, Bengaluru, 560103',
        isDefault: false
      }
    ],
    foodDNA: {
      'usr-default-alex': {
        score: 91,
        spicy: 86,
        sweet: 61,
        healthy: 78,
        indianAffinity: 94,
        chineseAffinity: 72,
        dessertAffinity: 66,
        proteinFocus: 82,
        budgetPref: 'mid',
        exploredCuisines: ['North Indian', 'Bengali', 'Chinese', 'Fast Food', 'Healthy']
      }
    },
    favorites_foods: {
      'usr-default-alex': ['f-butter-chicken', 'f-kosha-mangsho', 'f-smash-chicken-burger']
    },
    favorites_kitchens: {
      'usr-default-alex': ['k-spice-lab', 'k-bengal-bowl']
    },
    carts: {
      'usr-default-alex': []
    },
    orders: [
      {
        id: 'MG-84920',
        userId: 'usr-default-alex',
        placedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        kitchenName: 'The Biryani Lab',
        kitchenId: 'k-biryani-lab',
        items: [
          {
            food: {
              id: 'f-chicken-biryani',
              name: 'Dum Pukht Chicken Biryani',
              price: 349,
              rating: 4.9,
              cuisine: 'Mughlai',
              image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
            },
            quantity: 2
          },
          {
            food: {
              id: 'f-mango-lassi',
              name: 'Alphonso Mango Lassi',
              price: 79,
              rating: 4.8,
              cuisine: 'Beverages',
              image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80'
            },
            quantity: 1
          }
        ],
        subtotal: 777,
        deliveryFee: 0,
        taxes: 39,
        tipAmount: 20,
        discountAmount: 59,
        totalAmount: 777,
        paymentMethod: 'UPI (alex.roy@okaxis)',
        deliveryAddress: 'Flat 402, Quantum Towers, 80 Feet Road, Koramangala 4th Block, Bengaluru, 560034',
        status: 'Delivered',
        stage: 7,
        etaMinutes: 0,
        ratingGiven: 5,
        driver: {
          name: 'Sujay Bhunia',
          phone: '+917384424220',
          displayPhone: '+91 73844 24220',
          rating: 5.0,
          vehicleNumber: 'WB-34-BZ-5521',
          photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
        }
      },
      {
        id: 'MG-78321',
        userId: 'usr-default-alex',
        placedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
        kitchenName: 'Bengal Bowl',
        kitchenId: 'k-bengal-bowl',
        items: [
          {
            food: {
              id: 'f-bengali-thali',
              name: 'Grand Royal Bengali Thali',
              price: 499,
              rating: 4.9,
              cuisine: 'Bengali',
              image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80'
            },
            quantity: 1
          },
          {
            food: {
              id: 'f-mishti-doi',
              name: 'Earthen Pot Mishti Doi',
              price: 99,
              rating: 4.9,
              cuisine: 'Desserts',
              image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
            },
            quantity: 2
          }
        ],
        subtotal: 697,
        deliveryFee: 0,
        taxes: 35,
        tipAmount: 0,
        discountAmount: 35,
        totalAmount: 697,
        paymentMethod: 'Credit Card (Ending 8842)',
        deliveryAddress: 'Flat 402, Quantum Towers, 80 Feet Road, Koramangala 4th Block, Bengaluru, 560034',
        status: 'Delivered',
        stage: 7,
        etaMinutes: 0,
        ratingGiven: 5,
        driver: {
          name: 'Vikram Das',
          phone: '+91 97120 44589',
          rating: 4.8,
          vehicleNumber: 'KA-01-AB-1299',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80'
        }
      }
    ]
  };
};

// Read Database
export const readDB = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading DB:', err);
    return getInitialData();
  }
};

// Write Database atomically
export const writeDB = (data) => {
  try {
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
    return true;
  } catch (err) {
    console.error('Error writing DB:', err);
    return false;
  }
};

// Initialize DB on boot
readDB();
