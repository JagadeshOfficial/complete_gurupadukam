import fs from 'fs';

const fileContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = fileContent.split('\n');

const keyword = 'SELECT';
const matches = [];

lines.forEach((line, index) => {
  const lineNum = index + 1;
  if (line.includes('users') && line.includes('SELECT')) {
    matches.push({ lineNum, content: line.trim() });
  }
});

console.log(`Found ${matches.length} matches:`);
matches.forEach(m => {
  console.log(`L${m.lineNum}: ${m.content}`);
});
