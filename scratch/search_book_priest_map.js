const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('.map(') && (line.includes('purohit') || line.includes('priest') || line.includes('acharya') || line.includes('group.list'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    for (let i = idx; i < Math.min(idx + 10, lines.length); i++) {
      console.log(`  ${i + 1}: ${lines[i]}`);
    }
  }
});
