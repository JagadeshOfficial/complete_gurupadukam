const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

console.log("--- Scanning for create class end ---");
lines.forEach((line, idx) => {
  if (line.includes('Gurukulam class batch added successfully')) {
    for (let i = idx - 5; i < idx + 10; i++) {
      console.log(`${i+1}: ${lines[i]}`);
    }
  }
  if (line.includes('Purohit booking requested! Awaiting Acharya confirmation.')) {
    console.log("--- Scanning for book purohit end ---");
    for (let i = idx - 5; i < idx + 10; i++) {
      console.log(`${i+1}: ${lines[i]}`);
    }
  }
  if (line.includes('Gurukulam class details scheduled and updated successfully')) {
    console.log("--- Scanning for update class end ---");
    for (let i = idx - 5; i < idx + 10; i++) {
      console.log(`${i+1}: ${lines[i]}`);
    }
  }
});
