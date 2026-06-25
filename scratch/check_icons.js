import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx', 'utf8');
const lines = content.split('\n');

for (let i = 0; i < 40; i++) {
  if (lines[i].includes('lucide-react')) {
    console.log(`Line ${i + 1}: ${lines[i].trim()}`);
  }
}
