import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PriestProfile.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('view classes')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    // Print 5 lines before and 5 lines after
    for (let i = -5; i <= 5; i++) {
      if (lines[idx + i]) {
        console.log(`  Line ${idx + 1 + i}: ${lines[idx + i].trim()}`);
      }
    }
  }
});
