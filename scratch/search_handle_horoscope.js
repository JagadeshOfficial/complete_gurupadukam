import fs from 'fs';

const serverContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/backend/server.js', 'utf8');
const bookPriestContent = fs.readFileSync('C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages/BookPriest.tsx', 'utf8');

console.log("=== SERVER.JS HOROSCOPE OCCURRENCES ===");
serverContent.split('\n').forEach((line, idx) => {
  if (line.toLowerCase().includes('horoscope')) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});

console.log("=== BOOKPRIEST.TSX HOROSCOPE BOOKING OCCURRENCES ===");
bookPriestContent.split('\n').forEach((line, idx) => {
  if (line.includes('handleHoroscopeBooking') || line.includes('/api/')) {
    if (line.toLowerCase().includes('horoscope') || line.toLowerCase().includes('astrology')) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
