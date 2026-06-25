import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('INSERT INTO users') || (idx > 1000 && idx < 1180 && line.includes('users'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
