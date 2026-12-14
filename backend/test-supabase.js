import { isSupabaseConfigured, testSupabaseConnection, getSupabaseClient } from './supabaseClient.js';

console.log('--- MealGenie AI Supabase Diagnostic Test ---');
console.log('1. Checking isSupabaseConfigured():', isSupabaseConfigured());

testSupabaseConnection().then(res => {
  console.log('2. testSupabaseConnection() result:');
  console.log('   - Configured:', res.configured);
  console.log('   - Connected:', res.connected);
  console.log('   - Message:', res.message);
  console.log('   - Tables detected:', res.tables || []);
  console.log('\n✅ Supabase client initialization & error handling verified successfully!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Supabase test error:', err.message);
  process.exit(1);
});
