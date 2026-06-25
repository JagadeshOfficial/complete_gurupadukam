const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

for (let i = 10; i < 45; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
