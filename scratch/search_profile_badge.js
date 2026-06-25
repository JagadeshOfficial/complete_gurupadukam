const fs = require('fs');
const filePath = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/PriestProfile.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('verified') || line.includes('Verified') || line.includes('badge') || line.includes('bookings_count') || line.includes('Badge')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
