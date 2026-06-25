import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('sendEmailNotification') || line.includes('Invoice') || line.includes('invoice') || line.includes('/api/orders')) {
    if (line.includes('email') || line.includes('Order') || line.includes('order') || line.includes('app.post')) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
