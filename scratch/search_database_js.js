const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('CREATE INDEX') || line.includes('index') || line.includes('purohit_reviews') || line.includes('purohit_bookings')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
