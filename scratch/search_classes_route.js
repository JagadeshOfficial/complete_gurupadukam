const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes("app.get('/api/classes'") || line.includes('app.get("/api/classes"')) {
    console.log(`GET /api/classes starts at line ${idx + 1}`);
    for (let i = idx; i < Math.min(idx + 35, lines.length); i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
  }
});
