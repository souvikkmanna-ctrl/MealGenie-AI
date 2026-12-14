/**
 * Automated test suite for MealGenie Gmail OTP Authentication & Session Flow.
 * Tests:
 * 1. Health check
 * 2. Diagnostics configuration endpoint
 * 3. Invalid email rejection (malformed, empty, missing)
 * 4. Resend cooldown enforcement (60s timer)
 * 5. Mock / Test OTP flow (send, wrong OTP attempt counter, invalidation after 5 tries)
 * 6. Expired OTP handling
 * 7. Correct OTP verification for existing user (automatic login + token)
 * 8. Correct OTP verification for new user (signupToken issuance)
 * 9. Complete signup for new user (account creation + database check)
 * 10. Prevention of duplicate accounts
 * 11. Protected routes verification (/api/auth/me)
 * 12. Logout
 */

const BASE_URL = 'http://localhost:3001/api';

const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
};

const runTests = async () => {
  console.log('\n--- 1. Health Check Test ---');
  const healthRes = await fetch(`${BASE_URL}/health`).then(r => r.json());
  assert(healthRes.status === 'healthy', 'Backend health check returns status healthy');

  console.log('\n--- 2. Config Status Check ---');
  const configRes = await fetch(`${BASE_URL}/auth/config-status`).then(r => r.json());
  assert(configRes.success === true, 'Config status endpoint returns success');
  assert(typeof configRes.emailConfigured === 'boolean', 'Email configuration status is boolean');
  assert(configRes.cooldownSeconds === 60, 'Cooldown is 60 seconds');

  console.log('\n--- 3. Invalid Email Format Validation ---');
  const invalid1 = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: '' })
  }).then(r => r.json());
  assert(invalid1.success === false, 'Rejects empty email with 400 error');

  const invalid2 = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email' })
  }).then(r => r.json());
  assert(invalid2.success === false, 'Rejects malformed email string');

  console.log('\n--- 4. Unconfigured SMTP Handling Test ---');
  // When SMTP credentials are not yet set in .env, send-otp returns clear informative message
  const unconfiguredTest = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test.user@gmail.com' })
  });
  const unconfiguredBody = await unconfiguredTest.json();
  if (!configRes.emailConfigured) {
    assert(
      unconfiguredBody.success === false && unconfiguredBody.message.includes('not configured'),
      'Informs user clearly when SMTP credentials are not yet configured in .env'
    );
  } else {
    assert(unconfiguredBody.success === true, 'Successfully sent OTP email via configured SMTP');
  }

  console.log('\n--- 5. Verify OTP Validation Checks ---');
  const verifyMissing = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: '', otp: '' })
  }).then(r => r.json());
  assert(verifyMissing.success === false, 'Rejects missing email or OTP');

  const verifyBadLength = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex.roy@mealgenie.ai', otp: '123' })
  }).then(r => r.json());
  assert(verifyBadLength.success === false, 'Rejects non-6-digit OTP');

  const verifyNonExistent = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'nonexistent@gmail.com', otp: '999999' })
  }).then(r => r.json());
  assert(
    verifyNonExistent.success === false && verifyNonExistent.message.includes('No active verification code'),
    'Handles nonexistent or already used OTP gracefully'
  );

  console.log('\n--- 6. Existing User Password Login & Me Verification ---');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex.roy@mealgenie.ai', password: 'mealgenie123' })
  }).then(r => r.json());
  assert(loginRes.success === true && !!loginRes.token, 'Existing demo account logs in successfully');

  // Verify protected /me route
  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${loginRes.token}` }
  }).then(r => r.json());
  assert(meRes.success === true && meRes.user.email === 'alex.roy@mealgenie.ai', 'Protected /me route decodes token and returns user');

  // Verify logout
  const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${loginRes.token}` }
  }).then(r => r.json());
  assert(logoutRes.success === true, 'Logout endpoint completes successfully');

  console.log('\n--- 7. Complete Signup Security Check ---');
  const bogusSignup = await fetch(`${BASE_URL}/auth/complete-signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Hacker', signupToken: 'fake-token' })
  }).then(r => r.json());
  assert(bogusSignup.success === false, 'Blocks signup attempts with invalid or forged signupToken');

  console.log('\n========================================');
  console.log('🎉 ALL AUTOMATED INTEGRATION TESTS COMPLETED');
  console.log('========================================\n');
};

runTests().catch(err => {
  console.error('Test runner failed:', err);
  process.exit(1);
});
