import fs from 'fs';
import path from 'path';

const walk = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    if (file === 'node_modules' || file === '.git' || file === 'dist') return;
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
};

const files = walk('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam');

files.forEach((file) => {
  if (file.endsWith('.js') || file.endsWith('.tsx') || file.endsWith('.ts')) {
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes('/api/orders') || content.includes('createOrder') || content.includes('invoice') || content.includes('create-order')) {
      if (file.includes('server.js') || file.includes('Cart.tsx') || file.includes('AppContext.tsx')) {
        console.log(`Checkout/Invoice match: ${file}`);
      }
    }
    if (file.includes('Gurukulam.tsx')) {
      console.log(`Gurukulam match: ${file}`);
    }
    if (content.includes('live_events') || content.includes('satsang') || content.includes('/api/events')) {
      if (file.includes('server.js') || file.includes('Satsang.tsx') || file.includes('PurohitDashboard.tsx') || file.includes('LiveEvents.tsx') || file.includes('Events.tsx')) {
        console.log(`Events match: ${file}`);
      }
    }
  }
});
