import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PurohitDashboard.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('horoscope') || line.toLowerCase().includes('consult')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
