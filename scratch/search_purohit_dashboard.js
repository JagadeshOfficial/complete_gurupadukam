import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PurohitDashboard.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('title') && line.includes('input') && line.includes('onChange')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
  if (line.includes('proposeClass') || line.includes('newClass') || line.includes('Propose New Course')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
