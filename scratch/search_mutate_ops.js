const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

const mutators = [
  "app.post('/api/purohits",
  'app.post("/api/purohits',
  "app.put('/api/purohits",
  'app.put("/api/purohits',
  "app.post('/api/classes",
  'app.post("/api/classes',
  "app.put('/api/classes",
  'app.put("/api/classes',
  "app.post('/api/reviews",
  'app.post("/api/reviews',
  "purohit_bookings",
  "purohit_reviews",
  "classes"
];

lines.forEach((line, idx) => {
  if (line.includes("app.post(") || line.includes("app.put(") || line.includes("app.delete(")) {
    if (line.includes("purohit") || line.includes("class") || line.includes("booking") || line.includes("review") || line.includes("admin")) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
