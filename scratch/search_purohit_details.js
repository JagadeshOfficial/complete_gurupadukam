import fs from 'fs';
import path from 'path';

const pagesDir = 'C:/Users/DELL/.gemini/antigravity/scratch/Gurupadukam/frontend/pages';
const files = fs.readdirSync(pagesDir);

console.log('=== SEARCHING FOR VIDEO_URL IN FRONTEND/PAGES ===');
files.forEach(file => {
  if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js')) {
    const content = fs.readFileSync(path.join(pagesDir, file), 'utf8');
    if (content.includes('video_url')) {
      console.log(`Found reference in file: ${file}`);
    }
  }
});
