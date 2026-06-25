const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('useState') || line.includes('const {') || line.includes('const navigate =')) {
    if (idx < 200) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
