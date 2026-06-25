const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('border-') && (line.includes('card') || line.includes('rounded-2xl') || line.includes('purohit') || line.includes('priest'))) {
    if (idx > 1200 && idx < 1700) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
