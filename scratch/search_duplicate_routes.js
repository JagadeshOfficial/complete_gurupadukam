import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes("app.get('/api/purohits/") || line.includes('app.get("/api/purohits/')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
