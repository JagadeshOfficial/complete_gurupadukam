import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Register.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('govIdNumber') || line.includes('govIdType') || line.includes('Aadhaar')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
