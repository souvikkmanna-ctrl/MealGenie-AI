import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Ensure backend/.env is loaded
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseSecretKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

let supabaseInstance = null;

/**
 * Checks if Supabase credentials are configured in backend/.env
 * @returns {boolean}
 */
export const isSupabaseConfigured = () => {
  if (!supabaseUrl || !supabaseSecretKey) return false;
  if (supabaseUrl.includes('your-project') || supabaseSecretKey.includes('your-secret-key')) return false;
  return true;
};

/**
 * Returns the singleton Supabase client, or null if unconfigured
 * @returns {import('@supabase/supabase-js').SupabaseClient | null}
 */
export const getSupabaseClient = () => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseSecretKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });
    } catch (err) {
      console.error('[Supabase] Initialization error:', err.message);
      return null;
    }
  }

  return supabaseInstance;
};

/**
 * Tests connection to Supabase without printing or exposing secret keys
 * @returns {Promise<{ connected: boolean, configured: boolean, message: string, tables?: string[] }>}
 */
export const testSupabaseConnection = async () => {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      configured: false,
      message: 'Supabase credentials not configured. Please set SUPABASE_URL and SUPABASE_SECRET_KEY in backend/.env.'
    };
  }

  const client = getSupabaseClient();
  if (!client) {
    return {
      connected: false,
      configured: true,
      message: 'Failed to initialize Supabase client.'
    };
  }

  try {
    // Probe connection by checking one of the target tables or querying system
    const targetTables = ['users', 'food_items', 'drivers', 'orders', 'order_items', 'payments'];
    const detectedTables = [];

    for (const table of targetTables) {
      const { data, error } = await client.from(table).select('*').limit(1);
      if (!error || error.code === 'PGRST116') {
        detectedTables.push(table);
      }
    }

    return {
      connected: true,
      configured: true,
      message: 'Successfully connected to Supabase.',
      tables: detectedTables
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      message: `Connection test error: ${err.message}`
    };
  }
};

/**
 * Inspects columns for a given table to avoid assuming column names
 * @param {string} tableName
 * @returns {Promise<string[]>}
 */
export const inspectTableColumns = async (tableName) => {
  const client = getSupabaseClient();
  if (!client) return [];

  try {
    const { data, error } = await client.from(tableName).select('*').limit(1);
    if (error || !data || data.length === 0) {
      return [];
    }
    return Object.keys(data[0]);
  } catch {
    return [];
  }
};

export default getSupabaseClient;
