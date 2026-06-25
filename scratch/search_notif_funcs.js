import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('function triggerOrderConfirmedNotification') || line.includes('function triggerOrderPlacedNotification') || line.includes('const triggerOrderConfirmedNotification') || line.includes('const triggerOrderPlacedNotification') || line.includes('triggerOrderConfirmedNotification =') || line.includes('triggerOrderPlacedNotification =')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
