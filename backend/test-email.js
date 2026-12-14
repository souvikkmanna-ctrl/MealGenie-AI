import { verifyEmailConnection, sendOtpEmail } from './services/emailService.js';

async function main() {
  console.log('--- Testing Gmail SMTP Configuration ---');
  const check = await verifyEmailConnection();
  console.log('Verification result:', check);

  if (check.success) {
    console.log('Sending test OTP email to bhuniasujay580@gmail.com...');
    try {
      const res = await sendOtpEmail('bhuniasujay580@gmail.com', '789123');
      console.log('Send result:', res);
    } catch (e) {
      console.error('Send error:', e.message);
    }
  }
}

main();
