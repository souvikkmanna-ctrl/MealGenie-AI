import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n========================================================');
console.log('🍲 Starting MealGenie AI (Backend :3001 + Unified App :5173) ...');
console.log('   • Customer Website : http://localhost:5173/customer');
console.log('   • Delivery App PWA : http://localhost:5173/delivery');
console.log('   • Admin (Reserved) : http://localhost:5173/admin');
console.log('========================================================\n');

// 1. Launch Backend Server (Port 3001)
const backend = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env }
});

// 2. Launch Unified Frontend (Port 5173: /customer, /delivery, /admin)
const frontend = spawn('npx', ['vite'], {
  cwd: path.join(__dirname, 'my project'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env }
});

// Clean shutdown handler
const shutdown = (code = 0) => {
  try { backend.kill(); } catch {}
  try { frontend.kill(); } catch {}
  process.exit(code);
};

backend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`[MealGenie] Backend exited with code ${code}`);
  }
});

frontend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`[MealGenie] Frontend exited with code ${code}`);
  }
});

process.on('SIGINT', () => {
  console.log('\n[MealGenie] Shutting down services...');
  shutdown(0);
});

process.on('SIGTERM', () => {
  shutdown(0);
});
