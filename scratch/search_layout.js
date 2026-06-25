import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/components/Layout.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('Consecrated') || line.includes('Satgurus') || line.includes('double') || line.includes('hover')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
