const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('purohits.filter') || line.includes('filter(') || line.includes('search') || line.includes('searchQuery')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
