import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('async function seedVedicSystem()') || (idx > 1100 && idx < 1184 && line.includes('seedVedicSystem'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
