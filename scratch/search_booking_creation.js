import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

let start = -1;
lines.forEach((line, idx) => {
  if (line.includes('/api/purohits/bookings/book') || line.includes("INSERT INTO bookings")) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    if (start === -1) start = idx;
  }
});
