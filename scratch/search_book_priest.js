import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes("activeTab === 'directory'") || line.includes("purohitGroups.map")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
