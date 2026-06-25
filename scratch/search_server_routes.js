import fs from 'fs';

const fileContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const lines = fileContent.split('\n');

const matches = [];

lines.forEach((line, index) => {
  const lineNum = index + 1;
  if (line.includes('app.get(') || line.includes('app.post(') || line.includes('app.put(') || line.includes('app.delete(')) {
    if (line.includes('/api/')) {
      matches.push({ lineNum, content: line.trim() });
    }
  }
});

console.log(`Found ${matches.length} routes:`);
matches.forEach(m => {
  console.log(`L${m.lineNum}: ${m.content}`);
});
