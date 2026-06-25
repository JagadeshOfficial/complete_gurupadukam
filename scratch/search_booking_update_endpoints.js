const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('UPDATE purohit_bookings') && line.includes('status')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
