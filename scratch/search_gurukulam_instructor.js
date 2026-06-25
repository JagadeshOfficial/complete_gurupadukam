import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('handleInstructorClick') || line.includes('selectedInstructor')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
