import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes("app.post('/api/classes'") || line.includes('app.post("/api/classes"')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    // Print next 20 lines
    for (let i = 1; i <= 25; i++) {
      console.log(`Line ${idx + 1 + i}: ${lines[idx + i].trim()}`);
    }
  }
});
