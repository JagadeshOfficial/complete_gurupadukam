import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PriestProfile.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('useEffect')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    // Print 15 lines after
    for (let i = 1; i <= 15; i++) {
      if (lines[idx + i]) {
        console.log(`  Line ${idx + 1 + i}: ${lines[idx + i].trim()}`);
      }
    }
  }
});
