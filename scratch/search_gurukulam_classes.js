import fs from 'fs';

const fileContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx', 'utf8');
const lines = fileContent.split('\n');

const keywords = ['propose', 'instructor', 'create', 'register', 'class', 'course'];
const matches = [];

lines.forEach((line, index) => {
  const lineNum = index + 1;
  keywords.forEach(kw => {
    if (line.toLowerCase().includes(kw)) {
      matches.push({ lineNum, kw, content: line.trim() });
    }
  });
});

console.log(`Found ${matches.length} matches:`);
matches.slice(0, 100).forEach(m => {
  console.log(`L${m.lineNum} (${m.kw}): ${m.content.slice(0, 120)}`);
});
