import fs from 'fs';

const content = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/TrackOrder.tsx', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.toLowerCase().includes('horoscope') || line.toLowerCase().includes('astrology') || line.toLowerCase().includes('booking') || line.toLowerCase().includes('tab')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
