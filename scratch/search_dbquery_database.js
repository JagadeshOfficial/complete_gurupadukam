import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('export function dbQuery') || line.includes('function dbQuery')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    // Print 10 lines
    for (let i = 1; i <= 10; i++) {
      console.log(`  Line ${idx + 1 + i}: ${lines[idx + i].trim()}`);
    }
  }
});
