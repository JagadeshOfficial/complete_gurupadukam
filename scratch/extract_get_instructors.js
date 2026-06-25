const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Gurukulam.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

let startLine = -1;
let endLine = -1;

lines.forEach((line, idx) => {
  if (line.includes('const getInstructorsList =') || line.includes('function getInstructorsList')) {
    startLine = idx;
  }
  if (startLine !== -1 && endLine === -1 && idx > startLine && line.trim() === '};') {
    endLine = idx + 1;
  }
});

if (startLine !== -1 && endLine !== -1) {
  console.log(`getInstructorsList starts at line ${startLine + 1} and ends at line ${endLine}`);
  for (let i = startLine; i < endLine; i++) {
    console.log(`${i + 1}: ${lines[i]}`);
  }
} else {
  console.log("Could not find getInstructorsList function range. Here is a search around start line:", startLine);
  if (startLine !== -1) {
    for (let i = startLine; i < startLine + 100; i++) {
      console.log(`${i + 1}: ${lines[i]}`);
    }
  }
}
