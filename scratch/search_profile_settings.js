import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Profile.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('location') || line.includes('address') || line.includes('Address') || line.includes('avatar')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
