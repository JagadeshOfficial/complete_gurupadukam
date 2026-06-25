import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('/api/upload') || line.includes('multer') || line.includes('upload.')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
