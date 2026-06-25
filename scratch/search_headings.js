import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('filter') || line.toLowerCase().includes('acharya') || line.toLowerCase().includes('location')) {
    if (line.includes('h2') || line.includes('h3') || line.includes('span') || line.includes('div')) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
