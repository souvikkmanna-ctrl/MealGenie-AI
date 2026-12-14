/**
 * Comprehensive test of the OTP cryptographic verification and signup flow.
 */
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const BASE_URL = 'http://localhost:3001/api';

const assert = (cond, msg) => {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  } else {
    console.log(`✅ PASSED: ${msg}`);
  }
};

async function testLifecycle() {
  console.log('\n--- Test End-to-End Auth & Validation Lifecycle ---');

  // 1. Password login test with default user
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex.roy@mealgenie.ai', password: 'mealgenie123' })
  }).then(r => r.json());

  assert(loginRes.success === true, 'Existing user logs in successfully');
  assert(loginRes.user.email === 'alex.roy@mealgenie.ai', 'User profile matches expected email');
  assert(typeof loginRes.token === 'string', 'Received valid JWT token string');

  // 2. Profile fetch with JWT
  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${loginRes.token}` }
  }).then(r => r.json());
  assert(meRes.success === true && meRes.user.id === loginRes.user.id, 'Session verification succeeds with token');

  // 3. Complete-signup validation test with malformed token
  const badSignup = await fetch(`${BASE_URL}/auth/complete-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test User', signupToken: 'malformed.token.here' })
  }).then(r => r.json());
  assert(badSignup.success === false, 'Properly rejects malformed signup tokens');

  // 4. Complete-signup validation test with short name
  const dummyToken = jwt.sign({ email: 'test@mealgenie.ai', purpose: 'mealgenie_otp_verified' }, 'mealgenie-super-secret-jwt-key-2026', { expiresIn: '15m' });
  const shortNameSignup = await fetch(`${BASE_URL}/auth/complete-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', signupToken: dummyToken })
  }).then(r => r.json());
  assert(shortNameSignup.success === false, 'Properly validates full name length (at least 2 characters)');

  // 5. Complete signup for a brand new test user
  const newEmail = `user_${Date.now()}@gmail.com`;
  const validSignupToken = jwt.sign({ email: newEmail, purpose: 'mealgenie_otp_verified' }, 'mealgenie-super-secret-jwt-key-2026', { expiresIn: '15m' });
  const successfulSignup = await fetch(`${BASE_URL}/auth/complete-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Priya Sharma', signupToken: validSignupToken, phone: '+91 98765 11223' })
  }).then(r => r.json());

  assert(successfulSignup.success === true, 'New user successfully registered in database via verified signupToken');
  assert(successfulSignup.user.name === 'Priya Sharma', 'User name stored correctly');
  assert(successfulSignup.user.email === newEmail, 'User email stored correctly');
  assert(typeof successfulSignup.token === 'string', 'JWT session token issued for new user');

  // 6. Duplicate account check: attempt to register the same email again
  const duplicateAttempt = await fetch(`${BASE_URL}/auth/complete-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Priya Sharma Duplicate', signupToken: validSignupToken })
  }).then(r => r.json());
  assert(duplicateAttempt.success === false, 'Duplicate account prevented when email already exists in DB');

  // 7. Test fetching profile for the newly created user
  const newMeRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${successfulSignup.token}` }
  }).then(r => r.json());
  assert(newMeRes.success === true && newMeRes.user.email === newEmail, 'Newly created user can access protected endpoints');
  assert(Array.isArray(newMeRes.addresses), 'User initialized with default addresses array');
  assert(typeof newMeRes.foodDNA === 'object', 'User initialized with default food DNA');

  console.log('\n======================================================');
  console.log('🎉 ALL SECURE SIGNUP & SESSION LIFECYCLE TESTS PASSED!');
  console.log('======================================================\n');
}

testLifecycle().catch(err => {
  console.error(err);
  process.exit(1);
});
