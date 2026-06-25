const fs = require('fs');
const filePath = 'C:\\Users\\DELL\\.gemini\\antigravity\\scratch\\Gurupadukam\\backend\\server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

// Find lines containing GET or POST or PUT for /api/purohits
lines.forEach((line, idx) => {
  if (line.includes("app.get('/api/purohits'") || line.includes('app.get("/api/purohits"')) {
    console.log(`GET /api/purohits starts at line ${idx + 1}`);
    // Print 80 lines from here
    for (let i = idx; i < Math.min(idx + 120, lines.length); i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
  }
});
