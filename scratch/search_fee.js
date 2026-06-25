import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PriestProfile.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('fee') || line.includes('Fee')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
