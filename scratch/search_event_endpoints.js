import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('/api/events') || line.includes('FROM events') || line.includes('INSERT INTO events')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
