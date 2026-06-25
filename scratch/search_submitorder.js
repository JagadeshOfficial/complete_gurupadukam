import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/context/AppContext.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('submitOrder') || line.includes('const submitOrder') || line.includes('submitOrder =')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
