const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('createPool') || line.includes('mysql.createPool') || line.includes('mysqlPool =')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
    for (let i = idx - 2; i < Math.min(idx + 15, lines.length); i++) {
      console.log(`  ${i + 1}: ${lines[i]}`);
    }
  }
});
