const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('specializationFilter') || line.includes('setLocationFilter') || line.includes('setSpecializationFilter')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
