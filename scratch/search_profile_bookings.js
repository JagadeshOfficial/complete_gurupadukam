import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/Profile.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('bookings') || line.toLowerCase().includes('horoscope') || line.toLowerCase().includes('astrology')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
