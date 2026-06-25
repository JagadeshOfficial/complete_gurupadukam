import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('interface Purohit') || line.includes('type Purohit')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    for(let i=0; i<15; i++) {
      console.log(`  ${lines[idx + i + 1]}`);
    }
  }
});
