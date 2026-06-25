const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('fetch(') || line.includes('useEffect') || line.includes('getInstructorsList')) {
    console.log(`Match at line ${idx + 1}: ${line.trim()}`);
    // Print 10 lines from here
    for (let i = idx; i < Math.min(idx + 15, lines.length); i++) {
      console.log(`  ${i + 1}: ${lines[i]}`);
    }
  }
});
