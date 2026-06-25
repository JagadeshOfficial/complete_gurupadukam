import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

let start = false;
lines.forEach((line, idx) => {
  if (line.includes('CREATE TABLE IF NOT EXISTS horoscopes')) {
    start = true;
  }
  if (start) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    if (line.includes(')')) {
      start = false;
    }
  }
});
