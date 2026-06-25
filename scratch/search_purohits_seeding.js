import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('INSERT INTO purohits') || (idx > 800 && idx < 1200 && line.includes('purohits'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
