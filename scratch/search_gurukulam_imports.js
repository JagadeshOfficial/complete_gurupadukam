const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

for (let i = 0; i < 20; i++) {
  if (lines[i].includes('lucide-react')) {
    console.log(`Line ${i + 1}: ${lines[i]}`);
  }
}
