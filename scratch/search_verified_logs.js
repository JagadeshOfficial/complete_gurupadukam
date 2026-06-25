import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/database.js', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('verified successfully') || line.includes('sqlite3') || line.includes('SQLite database tables')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
