const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('status =') && (line.includes('booking') || line.includes('book'))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
  if (line.includes("'Completed'") || line.includes('"Completed"') || line.includes("'Completed_Session'") || line.includes('"Completed_Session"')) {
    console.log(`Line ${idx + 1} (Completed match): ${line.trim()}`);
  }
});
