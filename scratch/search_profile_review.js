const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PriestProfile.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('review') || line.includes('Rating') || line.includes('rating') || line.includes('/reviews')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
